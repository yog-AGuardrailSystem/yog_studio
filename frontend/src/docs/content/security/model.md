# Security model

YOG's security comes from a few deliberate choices. Each one removes a way a guard could quietly fail open.

## Default deny

If no rule allows a request, the answer is DENY. A forgotten rule, a misspelled action name or a request nobody thought of is refused, not allowed.

## Deny wins

A matching `deny` beats every `allow` and every `require_approval`. A narrow deny rule written for a dangerous case cannot be undone by a broad allow written later, or written by someone else.

## Fail closed

Every kind of error is an error result that callers must treat as DENY: a type mismatch, an invalid regular expression, a malformed JSON request, an unknown field, a reached limit. The engine never turns an error into ALLOW, and the libraries and Studio code around it follow the same rule.

## Deterministic

Evaluation reads no clock, file, network or random source. The same policy and request always give the same answer, so tests and audits can be repeated exactly. Time and state are inputs the caller sends.

## Values never become policy

In a JSON request, values are typed data. A value full of quotes, semicolons or newlines cannot add a fact or a rule. (The text `--context` form exists for trusted callers only.)

## Bounded work

No recursion, and limits on steps, depth, solutions, time and memory, so neither a hostile policy nor a hostile request can make the engine run away. Regular expressions run in linear time.

## Small and checked

The language has ten keywords and no side effects. Every policy is compiled and checked before it can answer. The C engine is tested against the Python reference engine with differential and exhaustive small-model tests.

## What YOG relies on you for

- **Enforcing the answer.** YOG only decides. The program around the agent must refuse on DENY, wait on REQUIRE_APPROVAL, and perform every obligation.
- **Honest inputs.** If the caller sends the wrong owner, hour or path, YOG decides on wrong facts. Build requests from trusted sources, and canonicalise paths and URLs first.
- **Placement.** Put the check where the agent cannot skip it: ideally a separate process that holds the credentials.

See the [threat model](/docs/security/threat-model) for what is in and out of scope.
