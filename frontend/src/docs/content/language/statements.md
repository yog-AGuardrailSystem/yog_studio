# Statements

A policy is a list of statements. There are eight kinds.

```text
version 2                                   optional; must be first
input   name(type, ...)                     data supplied with each request
fact    name(value, ...)                    data written in the policy
rule    name(args):            body         a derived predicate
allow   action(Actor, Resource): body       a decision that permits
deny    action(Actor, Resource): body       a decision that forbids
require_approval action(Actor, Resource): body   a decision that needs a person
query   name(args)                          a question, for tools and tests
```

## `version`

`version N` declares the language version. It must be the first statement and appear once. YOG 1.0 accepts 1 and 2. A policy without it is version 1; version 1 policies behave exactly as they always did.

## `input`

`input name(type, ...)` declares a predicate whose facts arrive with each request, never in the policy. Each type is `text`, `int`, `bool` or `any`.

```yog
version 2
input arg(text, any)
input hour(text, int)

allow run_tool(Agent, read_file):
    arg("path", P)
    hour(now, H)
    H < 18

# agent run_tool read_file | arg("path", "/a"); hour(now, 9) -> ALLOW
# agent run_tool read_file | arg("path", "/a"); hour(now, 20) -> DENY
```

An input cannot also be a fact, rule or decision, cannot be declared twice, and values written for it in the policy must match its types (checked at compile time). Request facts are type-checked when they arrive; a wrong type is an evaluation error. The JSON request format fills the standard inputs `arg`, `env`, `state`, `state_version` and `now` ([JSON requests](/docs/tools/json)).

## `fact`

`fact name(value, ...)` states one true thing. Facts are ground: no variables, no wildcard. A predicate always has at least one argument.

## `rule`

```yog
fact role(alice, admin)
fact role(carol, owner)

rule is_staff(P):
    role(P, admin)

rule is_staff(P):
    role(P, owner)

query is_staff(Who)
```

The head holds when every goal in the body holds. Several rules with the same head are alternatives (OR). Every variable in the head must be bound by the body.

## `allow`, `deny`, `require_approval`

Decision clauses. The head is always `action(Actor, Resource)`: exactly two arguments, filled from the request. Each argument is a variable or a fixed name (the clause then only applies to that actor or resource).

```yog
fact role(alice, admin)
fact frozen(prod_db)

allow can_delete(User, DB):
    role(User, admin)

deny can_delete(User, DB):
    frozen(DB)

# alice can_delete test_db -> ALLOW
# alice can_delete prod_db -> DENY
# bob can_delete test_db -> DENY
```

How the three kinds combine is on [How decisions are made](/docs/language/decisions).

## Goals inside a body

| Goal | Holds when |
|---|---|
| `name(args)` | a fact, rule or input fact matches |
| `not name(args)` | no match can be found (all its variables must already be bound) |
| `A == B`, `A != B`, `A < B`, ... | the comparison is true (variables must already be bound) |
| `builtin(args)` | the built-in test passes ([built-ins](/docs/language/built-ins)) |
| `obligation name(args)` | always; it attaches a duty to the result (only in `allow` and `require_approval`) |

Goals are tried top to bottom.

## `query`

`query name(args)` asks for every way to prove the atom. `yogc run` prints the answers. Queries do not affect decisions; use `yogc check` for those.

## Next

[Built-in predicates](/docs/language/built-ins).
