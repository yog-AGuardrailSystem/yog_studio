# Compile-time rules

Before a policy answers any request, the compiler checks it. A policy that breaks any rule below does not load, so it can never answer ALLOW. Each rule links to the matching entry in [Error messages](/docs/help/errors).

| Rule | Meaning | Error code |
|---|---|---|
| C0 | Facts are ground: no variables, no `_`. | [`fact_not_ground`](/docs/help/errors#fact-not-ground) |
| C1 | A predicate has one role: fact, rule head, decision head or input. Built-in names are reserved. | [`predicate_role_conflict`](/docs/help/errors#predicate-role-conflict), [`input_role_conflict`](/docs/help/errors#input-role-conflict), [`builtin_redefined`](/docs/help/errors#builtin-redefined) |
| C2 | Every variable in a rule head is bound by the body. | [`unbound_head_variable`](/docs/help/errors#unbound-head-variable) |
| C3 | Variables in `not` and comparisons are bound by an earlier goal; booleans compare only with `==` and `!=`. | [`unbound_in_not`](/docs/help/errors#unbound-in-not), [`unbound_in_comparison`](/docs/help/errors#unbound-in-comparison), [`bool_comparison`](/docs/help/errors#bool-comparison) |
| C4 | Every called predicate is defined (built-ins always are). | [`undefined_predicate`](/docs/help/errors#undefined-predicate), [`builtin_arity`](/docs/help/errors#builtin-arity) |
| C5 | The rule dependency graph has no cycles (no recursion). | [`rule_cycle`](/docs/help/errors#rule-cycle) |
| C6 | Values passed to an input predicate match its declared types. | [`input_type_mismatch`](/docs/help/errors#input-type-mismatch) |
| C7 | Built-in arguments are bound by an earlier goal. | [`unbound_in_builtin`](/docs/help/errors#unbound-in-builtin) |
| C8 | `version` is first, appears once and is supported. | [`version_not_first`](/docs/help/errors#version-not-first), [`unsupported_version`](/docs/help/errors#unsupported-version) |
| C9 | `obligation` appears only in `allow` and `require_approval` bodies and uses bound variables. | [`obligation_not_allowed`](/docs/help/errors#obligation-not-allowed), [`unbound_in_obligation`](/docs/help/errors#unbound-in-obligation) |

## Why "bound before use"

YOG reads a body top to bottom. A test such as `X > 3`, `not p(X)` or `under(P, "/w")` only checks a value; it cannot invent one. Requiring the value first means every condition has exactly one meaning, and the engine never has to guess what "all X such that X is not suspended" means.

## Why no recursion

Without recursion every evaluation finishes, and the work it can take is bounded by the policy's size. Hierarchies (managers of managers, nested groups) are written with a fixed number of levels, or the caller sends the answer as a fact. Recursion may come later behind a new `version`.

## Next

[Limits](/docs/language/limits).
