# How decisions are made

For a request `(actor, action, resource)` plus its facts, the engine looks at every decision clause whose head is `action(Actor, Resource)`.

## Precedence

1. If any `deny` clause holds → **DENY** (no obligations).
2. Else if any `require_approval` clause holds → **REQUIRE_APPROVAL**, with the obligations of those clauses.
3. Else if any `allow` clause holds → **ALLOW**, with the obligations of those clauses.
4. Else → **DENY** (default deny).

If no clause of any kind defines the action, the answer is DENY with the reason `no allow/deny clause defines action X/2`. Any evaluation error (a type mismatch, an invalid pattern, a limit reached, a malformed request) is an **error result**, and every caller must treat it as DENY. An error is never an ALLOW.

```yog
version 2
input arg(text, any)

allow pay(Agent, Account):
    arg("amount", A)
    A <= 100

require_approval pay(Agent, Account):
    arg("amount", A)
    A > 100

deny pay(Agent, Account):
    arg("amount", A)
    A > 10000

# {"actor": "a", "action": "pay", "resource": "acct", "args": {"amount": 50}} -> ALLOW
# {"actor": "a", "action": "pay", "resource": "acct", "args": {"amount": 500}} -> REQUIRE_APPROVAL
# {"actor": "a", "action": "pay", "resource": "acct", "args": {"amount": 50000}} -> DENY
# {"actor": "a", "action": "pay", "resource": "acct", "args": {"amount": "lots"}} -> ERROR
```

## The reason

The result names the first clause of the winning kind that held: `allow clause at line 12 matched`. `matched_line` is that line, or 0 for a default deny.

## Evaluation

- Backward chaining, depth first, clauses in source order. For each goal, facts are tried before rules.
- Request facts behave exactly like facts added to the policy for that one request.
- `not p(...)` succeeds when `p(...)` has no solution (negation as failure).
- Recursion is rejected at compile time, so evaluation always ends. Resource [limits](/docs/language/limits) bound the work anyway.
- Nothing is read from a clock, file, network or random source.

## Obligations

When the winning kind is `allow` or `require_approval`, the result carries the obligations of the clauses of that kind that held: in clause order, one per `obligation` line, with duplicates (same name and argument values) removed. Each is `{name, args}`; argument types are kept. A DENY carries none. At most 256 per decision.

YOG never performs an obligation. The enforcement point must perform every obligation, or refuse the action.

## The laws YOG keeps

These are checked by generated and exhaustive tests in the engine repository (C engine against the reference):

1. **Determinism.** The same policy and request always give the same result.
2. **Order independence.** Reordering clauses never changes the decision or the set of obligations (only their order).
3. **Deny monotonicity.** Adding a `deny` clause never makes a decision more permissive.
4. **Allow monotonicity.** Adding an `allow` clause never makes a decision less permissive.
5. **Precedence.** A satisfied `deny` cannot be overridden; a satisfied `require_approval` overrides every `allow`.
6. **Obligation locality.** Obligations come only from the winning kind.
7. **Safe built-ins.** `under`, `matches`, `glob` and `cidr` run in time bounded by their input.

There is no machine-checked proof of these laws yet; the evidence is the test suites.

## Next

[Compile-time rules](/docs/language/compile-rules).
