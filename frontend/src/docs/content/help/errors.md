# Error messages

Every problem YOG can find before a request arrives, what it means, and how to fix it. The code in each heading (`fact_not_ground` and so on) is the one Studio's Workbench shows next to the message.

> [!TIP]
> Errors are reported with a line number (and, from the C engine, a column). Fix the **first** error first: one mistake can cause the ones after it.

There are two kinds of problem:

- **Compile errors** (on this page) stop a policy from loading at all. `yogc validate` exits with code 1. A policy with a compile error can never answer ALLOW.
- **Evaluation errors** happen while answering one request: comparing text with a number, a request with the wrong types, a limit reached. That request gets an error, which every caller must treat as **DENY**. See [Numbers and comparisons](/docs/learn/comparisons#types-must-match).

## Spelling and layout

### `bad_indentation`

The lines of a body are not indented the same way, or a tab was used.

```yog error=bad_indentation
fact role(alice, admin)

allow can_x(U, R):
    role(U, admin)
  role(U, admin)
```

**Fix:** indent every body line with the same number of spaces (4 is usual). Never use tabs.

### `unterminated_string`

A quoted value has no closing quote on the same line.

```yog error=unterminated_string
fact name(alice, "Alice)
```

**Fix:** add the closing `"`. A string cannot contain a `"` itself; YOG has no escape sequences.

### `unexpected_character`

A character that is not part of YOG, most often a single `=`, a `!` on its own, or a `;` at the end of a line.

```yog error=unexpected_character
fact role(alice, admin);
```

**Fix:** remove the `;` (statements end at the end of the line). Compare with `==`, write "not equal" as `!=`, and negate a whole condition with `not`. A tab used for indentation also gives this error.

### `old_fact_syntax`

A fact written the old `name(x) = value` way.

```yog error=old_fact_syntax
fact role(alice) = admin
```

**Fix:** the value is just another argument: `fact role(alice, admin)`. Studio's Workbench offers this rewrite as a one-click fix.

### `expected_term`

An argument was expected: a name, a quoted string, a number, a variable or `_`.

```yog error=expected_term
fact role(alice, )
```

**Fix:** fill in the missing argument, or remove the extra comma.

### `expected_token`

Something specific was missing: a `:` at the end of a head, a bracket, a comma, or a line break. The message says what was expected and what was found.

```yog error=expected_token
fact role(alice, admin)

allow can_x(U, R)
    role(U, admin)
```

**Fix:** here the head needs a `:` at the end. Also check brackets and commas, and that predicate names start with a lowercase letter (`Role(...)` is read as a variable).

### `unexpected_keyword`

A line starts with a keyword that cannot start a statement.

```yog error=unexpected_keyword
fact role(alice, admin)
not role(alice, admin)
```

**Fix:** statements start with `version`, `input`, `fact`, `rule`, `allow`, `deny`, `require_approval` or `query`. `not` and `obligation` only go inside an indented body.

### `empty_body`

A rule, allow or deny has no conditions under it.

**Fix:** add at least one indented condition below the head. (On the reference engine this shows as `expected_token`, "expected INDENT".)

### `int_out_of_range`

A number is too big or too small: numbers must fit in 64 bits (about ±9.2 quintillion). Reported by the C engine.

```text
fact limit(alice, 99999999999999999999999)
```

**Fix:** use a smaller number, or store the value as text if you only compare it for equality.

### `syntax_error`

The file ended in the middle of a statement.

**Fix:** look at the last lines for an unfinished statement or a missing `)`.

## Facts, rules and variables

### `fact_not_ground`

A fact contains a variable (a word starting with a capital letter).

```yog error=fact_not_ground
fact role(Alice, admin)
```

**Fix:** facts state concrete data. Write `alice`, or `"Alice"` in quotes. If you meant "every user", write a `rule` instead.

### `predicate_role_conflict`

One name is used for two jobs, for example as a fact and as a decision.

```yog error=predicate_role_conflict
fact can_delete(alice, database_1)

allow can_delete(User, DB):
    can_delete(User, DB)
```

**Fix:** every predicate is exactly one of: data (`fact`), derived (`rule`), a decision (`allow`/`deny`/`require_approval`) or an `input`. Rename one of them.

### `unbound_head_variable`

A variable in a rule's head never gets a value from the body.

```yog error=unbound_head_variable
fact role(alice, admin)

rule is_staff(Person):
    role(Someone, admin)
```

**Fix:** mention the head variable in a body condition: `role(Person, admin)`.

### `wildcard_not_allowed`

`_` ("anything") was used where a value must be produced, such as a rule head. Reported by the C engine; the reference engine reports it as `unbound_head_variable`.

```text
rule is_user(_):
    account(alice)
```

**Fix:** use a named variable and give it a value in the body.

### `undefined_predicate`

A condition uses a predicate that no fact, rule or input defines. Often a typo.

```yog error=undefined_predicate
fact role(alice, admin)

allow can_x(U, R):
    rol(U, admin)
```

**Fix:** correct the spelling (Studio suggests the closest name), or define it. Data that arrives with each request must be declared with `input`.

### `rule_cycle`

A rule depends on itself, directly or through other rules. YOG does not allow recursion, so every answer is quick and certain.

```yog error=rule_cycle
fact manages(alice, bob)

rule above(A, B):
    manages(A, B)
    above(B, A)
```

**Fix:** write the levels you need explicitly, for example `rule above(A, C): manages(A, B)` then `manages(B, C)` for two levels, or have the caller send the answer as a fact.

## Order of conditions

YOG reads a body from top to bottom. Some conditions only *test* values; they need an earlier line to have found those values.

### `unbound_in_not`

A variable inside `not` has no value yet.

```yog error=unbound_in_not
fact role(alice, member)
fact suspended(bob)

allow can_login(User, App):
    not suspended(Someone)
    role(User, member)
```

**Fix:** move the `not` below the line that gives the variable its value, or use a head variable.

### `unbound_in_comparison`

A comparison uses a variable that no earlier line has set.

```yog error=unbound_in_comparison
fact level(alice, 3)

allow can_x(U, R):
    L > 2
    level(U, L)
```

**Fix:** put the line that finds the value (`level(U, L)`) above the comparison.

### `unbound_in_builtin`

A built-in such as `under` or `matches` is called before its arguments have values.

```yog error=unbound_in_builtin
version 2
input arg(text, any)

allow run_tool(Agent, read_file):
    under(P, "/workspace")
    arg("path", P)
```

**Fix:** swap the lines so `arg("path", P)` comes first.

### `bool_comparison`

`true` or `false` compared with `<`, `<=`, `>` or `>=`.

```yog error=bool_comparison
version 2
fact flag(alice, true)

allow can_x(U, R):
    flag(U, F)
    F < true
```

**Fix:** booleans have no order. Use `F == true` or `F != true`.

## Version 2 features

### `version_not_first`

`version` appears after another statement, or more than once.

```yog error=version_not_first
fact role(alice, admin)
version 2
```

**Fix:** put `version 2` on the first line.

### `unsupported_version`

The policy asks for a language version this engine does not know.

```yog error=unsupported_version
version 3
fact role(alice, admin)
```

**Fix:** YOG 1.0 supports versions 1 and 2. Use `version 2`.

### `unknown_input_type`

An `input` declaration uses a type that does not exist.

```yog error=unknown_input_type
version 2
input arg(text, float)
```

**Fix:** each argument is `text`, `int`, `bool` or `any`.

### `duplicate_input`

The same input is declared twice.

```yog error=duplicate_input
version 2
input arg(text, any)
input arg(text, any)
```

**Fix:** delete the second declaration.

### `input_role_conflict`

A predicate is declared as an `input` and also written as a fact, rule or decision.

```yog error=input_role_conflict
version 2
input role(text, text)
fact role(alice, admin)
```

**Fix:** inputs arrive with each request; they are never written in the policy. Rename one of them.

### `input_type_mismatch`

A value written in the policy does not match the input's declared type.

```yog error=input_type_mismatch
version 2
input level(text, int)

allow can_x(U, R):
    level(U, high)
```

**Fix:** use a value of the declared type (here a whole number), or change the declaration.

### `builtin_redefined`

A fact or rule uses the name of a built-in.

```yog error=builtin_redefined
fact under(a, b)
```

**Fix:** `in`, `matches`, `glob`, `under`, `starts_with`, `ends_with`, `contains` and `cidr` are reserved. Choose another name.

### `builtin_arity`

A built-in was given the wrong number of arguments.

```yog error=builtin_arity
version 2
input arg(text, any)

allow can_x(U, R):
    arg("path", P)
    under(P)
```

**Fix:** `under`, `matches`, `glob`, `starts_with`, `ends_with`, `contains` and `cidr` take two arguments; `in` takes a value plus at least one candidate. See [built-ins](/docs/language/built-ins).

### `obligation_not_allowed`

An `obligation` line is in a `deny` rule (or a plain `rule`).

```yog error=obligation_not_allowed
version 2
input arg(text, any)

deny run_tool(Agent, shell):
    arg("command", C)
    contains(C, "sudo")
    obligation audit("blocked", C)
```

**Fix:** obligations belong in `allow` and `require_approval` rules only. A DENY carries no duties.

### `unbound_in_obligation`

An obligation uses a variable the rule never gives a value.

```yog error=unbound_in_obligation
version 2
fact role(alice, admin)

allow can_x(U, R):
    role(U, admin)
    obligation notify(Who)
```

**Fix:** use a variable the body sets (`U`, `R`), or a fixed value such as `notify(security_team)`.

## Anything else

### `error`

A message Studio does not have a friendlier explanation for yet. The engine's own text is always shown in full. If you see one, please report it with the policy that caused it.
