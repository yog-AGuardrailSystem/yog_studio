# JSON requests and results

The JSON form is the safe way to send request data: values are typed, and they never pass through policy text.

## Request

```json
{
  "request_id": "7c1e",
  "actor": "agent_17",
  "action": "run_tool",
  "resource": "sql_exec",
  "args":  { "query": "SELECT 1", "limit": 5, "tags": ["a", "b"], "opts": { "dry_run": true } },
  "env":   { "stage": "prod" },
  "state": { "version": 12, "values": { "deletes_last_10m": 3 } },
  "now":   1700000000,
  "facts": [ { "predicate": "tool_call", "args": ["sql_exec", "query"] } ]
}
```

`actor`, `action` and `resource` are required strings. Everything else is optional. **Unknown top-level fields are rejected**, so a typo such as `arg` cannot quietly change the answer.

## How it becomes facts

| Field | Becomes |
|---|---|
| `args.k = v` | `arg("k", v)` |
| `args.o.k = v` | `arg("o.k", v)` (nested objects join keys with dots, up to 8 levels) |
| `args.k = [v1, v2]` | `arg("k", v1)` and `arg("k", v2)` (elements must be plain values) |
| `env.*` | `env(key, v)`, same rules |
| `state.values.*` | `state(key, v)`, same rules |
| `state.version = n` | `state_version(n)` |
| `now = n` | `now(n)` |
| `facts[i]` | `predicate(args...)`: 1 to 16 plain arguments; the predicate cannot be a built-in |

JSON strings become text, integers become int, `true`/`false` become bool. Rejected: `null`, fractions and exponents, integers outside 64 bits, nested arrays, arrays of objects, duplicate keys, invalid UTF-8, NUL characters, more than 16 levels, 20,000 values or 4,096 facts, and anything over 1 MiB.

A policy reads these facts only if it declares them:

```yog
version 2
input arg(text, any)
input env(text, any)
input state(text, any)
input state_version(int)
input now(int)

allow run_tool(Agent, sql_exec):
    arg("opts.dry_run", true)
    env("stage", Stage)
    state("deletes_last_10m", D)
    D < 5

# {"actor": "a", "action": "run_tool", "resource": "sql_exec", "args": {"opts": {"dry_run": true}}, "env": {"stage": "prod"}, "state": {"version": 12, "values": {"deletes_last_10m": 3}}} -> ALLOW
# {"actor": "a", "action": "run_tool", "resource": "sql_exec", "args": {"opts": {"dry_run": false}}, "env": {"stage": "prod"}, "state": {"version": 12, "values": {"deletes_last_10m": 3}}} -> DENY
```

## Result

```json
{
  "decision": "REQUIRE_APPROVAL",
  "reason": "require_approval clause at line 22 matched",
  "matched_line": 22,
  "policy_version": 2,
  "obligations": [ { "name": "audit", "args": ["prod_call", "sql_exec"] } ],
  "trace": "..."
}
```

- `decision` is `ALLOW`, `DENY` or `REQUIRE_APPROVAL`.
- `obligations` is always present (possibly empty); argument types are kept.
- `trace` appears only with `--trace`. Traces contain request values, so treat them as sensitive.
- A failure is `{"error": {"message": "...", "line": 0, "column": 0}}`. **Callers must treat it as DENY.**
