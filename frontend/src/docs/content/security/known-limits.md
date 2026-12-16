# Known limits

Honest notes on YOG 1.0 and YOG Studio as they are today.

## Language

- **No recursion.** Hierarchies need one rule per level, or the caller sends flattened facts.
- **No arithmetic.** You cannot add or convert values in a rule (for example, turn `now` into an hour). The caller sends derived values.
- **Whole numbers only.** No decimals; Studio refuses fractional values rather than rounding them.
- **Strings have no escapes**, so a string cannot contain `"`.
- **`--context` text is split at every `;`**, even inside quotes. Only trusted callers should use it; everything else should use JSON.
- **An identifier that starts with `_`** (such as `_Tool`) is a constant, not a variable. Only a bare `_` is a wildcard. The engine team's older examples use `_Tool`; that pattern does not do what it looks like.
- **`query` is for facts and rules.** Use `check` for decisions, which applies the full DENY > REQUIRE_APPROVAL > ALLOW order.

## Built-ins

- `under` does not follow symlinks, decode percent-escapes, treat `\` as a separator or fold case. Canonicalise paths first.
- A malformed IP address is simply not inside any network, so a `deny ... cidr(...)` rule does not match it. Validate addresses in the allow rule when it matters.
- Text checks are literal: `contains(C, "rm ")` does not understand shell quoting.

## Performance

- Default-deny and join paths scan facts linearly. Measured before the current fact index, YOG was up to 40× slower than Cedar on large fact sets for those paths ([benchmarks](/docs/evidence/benchmarks)). For typical agent policies (tens of rules) a decision takes microseconds.

## Studio

- Generated policies are language version 1 (no approvals or obligations yet).
- In Studio's own flow, REQUIRE_APPROVAL is shown as DENY with the reason "requires approval": Studio does not run an approval workflow yet.
- Input support is Python only: MCP servers and OpenAI-style function-calling agents.
- The translator's quality with a live language model has not been benchmarked yet ([translator benchmark](/docs/evidence/translator)).
- The downloads are not code-signed or notarized.

## Reporting a problem

Engine issues go to the engine team's repository; Studio issues to the Studio repository. Include the policy, the request and the exact output.
