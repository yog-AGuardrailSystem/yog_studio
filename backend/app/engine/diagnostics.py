"""Turn the reference engine's raw error strings into friendly, structured diagnostics.

The engine only raises `YogError("line 7: expected :, got 'NEWLINE'")`-style text. We keep that text verbatim in
`Diagnostic.message` (so nothing is hidden) and add a stable `code`, a plain-English `hint`, and, where we can
be certain, a "did you mean" suggestion or a machine-applicable `fix`. The mapping is pattern based and covered by
tests/test_diagnostics.py against every compile-time message `engine/yog_ref.py` can raise.
"""
import difflib
import re

from app.engine.adapter import Diagnostic

_LINE = re.compile(r"^line (\d+):\s*(.*)$", re.S)


# Built-in predicates of language v2 -> how many arguments they take (engine/yog_ref.py BUILTINS).
_BUILTINS = {"in": "2 or more", "matches": "2", "glob": "2", "under": "2", "starts_with": "2",
             "ends_with": "2", "contains": "2", "cidr": "2"}

_C_PREFIX = re.compile(r"^Lexical error:\s*")
_C_EXPECTED = re.compile(r"^Expected (.+?),? found (\S+)$")


def _classify_c(body: str) -> tuple[str, str] | None:
    """Wording that only the C engine uses (engine/c_front, docs/COMPILER.md) -> (stable code, plain-English hint).
    Wording shared with the reference engine falls through to the patterns in classify()."""
    if body.startswith("tab characters are not allowed"):
        return ("bad_indentation", "Indent with spaces, never tabs (4 spaces is conventional).")
    if body.startswith("integer literal out of range"):
        return ("int_out_of_range", "Numbers must fit in 64 bits (about +/-9.2 quintillion).")
    if re.match(r"variable \S+ is not bound before `not`", body):
        return ("unbound_in_not", "Variables inside `not` must already be bound by an earlier condition. "
                                  "Move the `not` line below the line that binds them.")
    if re.match(r"variable \S+ is not bound before a comparison", body):
        return ("unbound_in_comparison", "A comparison can only use variables that an earlier condition has bound. "
                                         "Put the line that binds them above the comparison.")
    if body.startswith("wildcard is not allowed"):
        return ("wildcard_not_allowed", "`_` means 'anything' and cannot appear where a value must be produced "
                                        "(for example a rule head). Use a named variable instead.")
    m = _C_EXPECTED.match(body)
    if not m:
        return None
    want, got = m.group(1), m.group(2)
    if want.startswith("fact, rule, allow") and got == "NOT":
        return ("unexpected_keyword", "`not` only goes in front of a condition inside a body; a statement starts "
                                      "with fact, rule, allow, deny or query.")
    if want == "a term":
        return ("expected_term", "An argument was expected here: a name, a quoted string, a number, a variable or _.")
    if want.startswith("an indented body"):
        return ("empty_body", "A rule, allow or deny needs at least one condition on an indented line below it.")
    if want.startswith("':'"):
        return ("expected_token", "The head of a rule, allow or deny ends with a colon. The conditions go on the "
                                  "next lines, indented.")
    if want.startswith("newline"):
        return ("expected_token", "Put each fact, query and condition on its own line (something extra follows "
                                  "this one).")
    if want.startswith("predicate identifier"):
        return ("expected_token", "A predicate name was expected here (lowercase, like role or can_delete). "
                                  "Capitalised names are variables.")
    if want.startswith("fact, rule"):
        return ("expected_token", "Each statement starts with fact, rule, allow, deny or query. Conditions belong "
                                  "on indented lines under a head.")
    if want in ("')'", "'('"):
        return ("expected_token", "Check the parentheses and the commas between arguments.")
    return ("expected_token", f"Expected {want} here but found {got}.")


def _split(message: str) -> tuple[int | None, str]:
    m = _LINE.match(message)
    return (int(m.group(1)), m.group(2)) if m else (None, message)


def _closest(name: str, arity: int | None, known: dict[tuple[str, int], str]) -> str | None:
    """Best 'did you mean' among defined predicates. Same arity is preferred."""
    pool = [k for k in known if arity is None or k[1] == arity] or list(known)
    names = {n for n, _ in pool}
    near = difflib.get_close_matches(name, sorted(names), n=1, cutoff=0.6)
    if not near:
        return None
    arity_of = next(a for n, a in pool if n == near[0])
    return f"{near[0]}/{arity_of}"


def _locate(line: int | None, needle: str, source_lines: list[str] | None) -> int | None:
    """The engine reports semantic errors at the clause head. Point at the exact body line matching `needle`."""
    if not source_lines or not line or not (1 <= line <= len(source_lines)):
        return line
    for i in range(line - 1, len(source_lines)):
        text = source_lines[i]
        if i > line - 1 and text.strip() and not text[:1].isspace():
            break                                             # next top-level statement: stop
        if re.search(needle, text.split("#", 1)[0]):
            return i + 1
    return line


def classify(message: str, known: dict[tuple[str, int], str] | None = None,
             source_lines: list[str] | None = None, column: int | None = None) -> Diagnostic:
    """`known` maps (predicate, arity) -> role for 'did you mean'. `source_lines` lets a fix target exact text.
    `column` is the C engine's 1-based column (the reference engine has none)."""
    known = known or {}
    line, body = _split(message)
    body = _C_PREFIX.sub("", body)
    c_diag = _classify_c(body)

    def d(code: str, hint: str | None = None, suggestion: str | None = None, fix: dict | None = None) -> Diagnostic:
        return Diagnostic(code=code, line=line, column=column, message=message, hint=hint, suggestion=suggestion, fix=fix)

    if c_diag:
        return d(*c_diag)

    if body.startswith("inconsistent indentation"):
        return d("bad_indentation",
                 "Every condition under a rule, allow or deny must be indented by the same number of spaces "
                 "(4 is conventional). Tabs are not allowed: use spaces.")
    if body.startswith("unterminated string"):
        return d("unterminated_string", "A quoted value needs a closing double quote on the same line.")
    m = re.match(r"unexpected character (.+)$", body)
    if m:
        ch = m.group(1).strip("'\"")
        if ch == "=":
            text = source_lines[line - 1] if source_lines and line and 1 <= line <= len(source_lines) else ""
            # The older design docs wrote facts as `fact role(alice) = admin`. Offer the exact rewrite.
            old = re.match(r"^(\s*)fact\s+(\w+)\(([^()]*)\)\s*=\s*(\S+)\s*(#.*)?$", text)
            if old:
                indent, pred, args, val = old.group(1), old.group(2), old.group(3).strip(), old.group(4)
                new = f"{indent}fact {pred}({args}, {val})" + (f"  {old.group(5)}" if old.group(5) else "")
                return d("old_fact_syntax",
                         "This is the older `fact role(alice) = admin` form. In YOG the value is just another "
                         f"argument: `fact {pred}({args}, {val})`.",
                         fix={"line": line, "find": text, "replace": new})
            fix = None
            if text[:1].isspace():                              # inside a body: it was meant as a comparison
                at = [i for i, c in enumerate(text) if c == "=" and text[i - 1:i] not in ("=", "!", "<", ">")
                      and text[i + 1:i + 2] != "="]
                if len(at) == 1:
                    fix = {"line": line, "find": text, "replace": text[:at[0]] + "==" + text[at[0] + 1:]}
            return d("unexpected_character",
                     "A single = is not an operator in YOG. Use == to compare two values. Facts are written "
                     "like `fact role(alice, admin)`, with no equals sign.", fix=fix)
        if ch == "!":
            return d("unexpected_character",
                     "Use != for 'not equal'. To negate a whole condition, put `not` in front of it.")
        if ch == ";":
            return d("unexpected_character", "YOG statements end at the end of the line; remove the semicolon.")
        return d("unexpected_character", f"The character {ch!r} is not part of YOG.")
    if body.startswith("expected a term"):                  # must precede the generic "expected X, got Y"
        return d("expected_term", "An argument was expected here: a name, a quoted string, a number, a variable or _.")
    m = re.match(r"expected (.+?), got (.+)$", body)
    if m:
        want, got = m.group(1).strip(), m.group(2).strip()
        if want == ":":
            return d("expected_token",
                     "The head of a rule, allow or deny ends with a colon. The conditions go on the next lines, "
                     "indented.")
        if want == "NEWLINE":
            return d("expected_token",
                     "Put each fact, query and condition on its own line (something extra follows this one).")
        if want == "INDENT":
            return d("expected_token", "The conditions must be indented below their head line.")
        if want == "(":
            return d("expected_token", "A predicate needs parentheses around its arguments: role(User, admin).")
        if want == ")":
            return d("expected_token", "A closing parenthesis is missing, or two arguments are not separated by a comma.")
        if want == "IDENT":
            if got[:1] in ("'",) and got.strip("'")[:1].isupper():
                return d("expected_token", f"Predicate names must start with a lowercase letter (found {got}). "
                                           "Capitalised names are variables.")
            return d("expected_token", "A predicate name was expected here (lowercase, like role or can_delete).")
        if want == "KW":
            return d("expected_token",
                     "Each statement starts with fact, rule, allow, deny or query. Conditions belong on indented "
                     "lines under a head.")
        return d("expected_token", f"Expected {want} here but found {got}.")
    m = re.match(r"unexpected keyword (.+)$", body)
    if m:
        return d("unexpected_keyword",
                 f"{m.group(1)} cannot start a statement. Use fact, rule, allow, deny or query; "
                 "`not` only goes in front of a condition inside a body.")
    if body.startswith("facts must be ground"):
        return d("fact_not_ground",
                 "A fact states concrete data, so it cannot contain variables (names that start with a capital "
                 "letter). Use lowercase names, or write a rule/allow clause instead.")
    if body.startswith("empty rule body"):
        return d("empty_body", "A rule, allow or deny needs at least one condition on an indented line below it.")
    m = re.match(r"predicate (\S+?)/(\d+) (is both a fact and a rule head|is both a fact and a decision head|"
                 r"is both a rule and a decision head); pick one role for it", body)
    if m:
        return d("predicate_role_conflict",
                 f"{m.group(1)}/{m.group(2)} plays two roles. Each predicate is exactly one of: data (fact), "
                 "derived (rule) or decision (allow/deny). Rename one of them.")
    m = re.match(r"variable (\S+) in head of (\S+) is never bound by the body", body)
    if m:
        return d("unbound_head_variable",
                 f"In a rule, every variable in the head must appear in a condition below it, but {m.group(1)} "
                 f"does not. Add a condition that mentions {m.group(1)}.")
    m = re.match(r"unbound variable\(s\) (\[.*?\]) inside `not`", body)
    if m:
        line = _locate(line, r"\bnot\b", source_lines)
        return d("unbound_in_not",
                 f"Variables inside `not` must already be bound by an earlier condition ({m.group(1)}). "
                 "Move the `not` line below the line that binds them.")
    m = re.match(r"unbound variable\(s\) (\[.*?\]) in comparison", body)
    if m:
        line = _locate(line, r"(==|!=|<=|>=|<|>)", source_lines)
        return d("unbound_in_comparison",
                 f"A comparison can only use variables that an earlier condition has bound ({m.group(1)}). "
                 "Put the line that binds them above the comparison.")
    # Language v2 (YOG 1.0). Both engines use this wording.
    if body.startswith("version must be the first statement"):
        return d("version_not_first", "`version 2` has to be the very first statement of the policy, above every "
                                      "fact, input and rule. Comments and blank lines may come before it.")
    m = re.match(r"policy requires language version (\d+); this engine supports (\d+) to (\d+)", body)
    if m:
        return d("unsupported_version", f"This engine understands language versions {m.group(2)} to {m.group(3)}. "
                                        f"Write `version {m.group(3)}`, or leave the line out for version 1.")
    if body.startswith("unknown input type"):
        return d("unknown_input_type", "Each argument of an input is declared with one of four types: text, int, "
                                       "bool or any. For example `input arg(text, any)`.")
    m = re.match(r"input (\S+?)/(\d+) is declared twice", body)
    if m:
        return d("duplicate_input", f"{m.group(1)}/{m.group(2)} is already declared as an input. Remove the "
                                    "second declaration.")
    m = re.match(r"(?:predicate )?(\S+?)/(\d+) is an input \(supplied with each request\) and cannot also be a (\w+)",
                 body)
    if m:
        return d("input_role_conflict",
                 f"{m.group(1)}/{m.group(2)} is declared as an input, so its values arrive with each request. It "
                 f"cannot also be a {m.group(3)}. Rename one of them, or drop the input declaration.")
    m = re.match(r"(\S+?)/(\d+) is a built-in predicate and cannot be redefined", body)
    if m:
        return d("builtin_redefined", f"{m.group(1)} is one of YOG's built-ins (in, matches, glob, under, "
                                      "starts_with, ends_with, contains, cidr). Pick another name for your "
                                      "fact, rule or decision.")
    m = re.match(r"variable (\S+) is not bound before built-in (\S+)", body)
    if m:
        return d("unbound_in_builtin", f"Built-ins such as {m.group(2)} only test values; they never produce "
                                       f"them. Bind {m.group(1)} with an earlier condition first.")
    if body.startswith("obligation is only allowed in"):
        return d("obligation_not_allowed", "An obligation is something the caller must do when an action goes "
                                           "ahead, so it only makes sense in allow and require_approval "
                                           "clauses, never in deny or rule.")
    m = re.match(r"variable (\S+) is not bound by the clause body, so it cannot be used in an obligation", body)
    if m:
        return d("unbound_in_obligation", f"Every variable in an obligation must get its value from the "
                                          f"conditions of the clause. Add a condition that binds {m.group(1)}.")
    if body.startswith("booleans can only be compared with"):
        return d("bool_comparison", "true and false have no order. Use == or != with them, never < or >.")
    m = re.match(r"argument (\d+) of input (\S+?)/(\d+) must be (\w+)", body)
    if m:
        return d("input_type_mismatch", f"The input declaration says argument {m.group(1)} of {m.group(2)} is "
                                        f"{m.group(4)}, but a value of another type is used here.")
    m = re.match(r"(\S+?)/(\d+) is not defined by any fact or rule", body)
    if m and m.group(1) in _BUILTINS:
        return d("builtin_arity", f"{m.group(1)} is a built-in that takes {_BUILTINS[m.group(1)]} arguments, "
                                  f"not {m.group(2)}.")
    if m:
        name, arity = m.group(1), int(m.group(2))
        near = _closest(name, arity, known)
        line = _locate(line, r"\b" + re.escape(name) + r"\(", source_lines)
        return d("undefined_predicate",
                 f"{name}/{arity} is used here but nothing defines it. Add a fact or rule for it, or fix the spelling.",
                 suggestion=f"Did you mean {near}?" if near else None)
    if body.startswith("rule cycle"):
        return d("rule_cycle",
                 "Rules may not depend on themselves, directly or through other rules (YOG guarantees every "
                 "question terminates). Break the loop by removing one of the dependencies.")
    if body.startswith("syntax error"):
        return d("syntax_error", "The file ended unexpectedly. Check for an unfinished statement or a missing ).")
    return d("error", None)
