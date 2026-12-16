# The patched agent

Studio's patch adds one import and one decorator per tool. Everything else in your file stays as it was.

```python
from yog_runtime import yog_guard

@mcp.tool()
@yog_guard("unlock_door")
def unlock_door(door_id: str) -> str:
    ...
```

## What happens on each call

1. The call's arguments, the current hour and the day become context facts ([conventions](/docs/studio/conventions#how-a-call-becomes-facts)).
2. YOG decides `can_unlock_door(agent, <resource>)` against your approved `policy.yog`.
3. **ALLOW**: the tool body runs. **DENY**: `YogDenied` is raised with the reason, and the body never runs.
4. If `YOG_LOG` is set, each decision is appended to that file.

Any problem (the policy is missing or does not compile, a value cannot be represented, the engine fails) is a DENY.

## Files that ship together

| File | What it is |
|---|---|
| your patched agent | your code plus the decorators |
| `yog_runtime.py` | the guard; standalone, it does not need Studio |
| `yog.py` | the Python reference engine |
| `policy.yog` | the policy you approved |

The Export Pack tool downloads all four as one zip.

## Settings (environment variables)

| Variable | Meaning | Default |
|---|---|---|
| `YOG_POLICY` | path to the policy | `policy.yog` next to the runtime |
| `YOG_POLICY_SHA256` | refuse to run if the policy file's SHA-256 differs (it was changed after approval) | not checked |
| `YOG_ACTOR` | the actor name sent to YOG | `agent` |
| `YOG_YOGC` | path to a `yogc` binary: the C engine decides instead of the Python one, with no silent fallback | Python engine |
| `YOG_NOW` | pin the clock as `hour,day` for demos and tests, e.g. `3,sat` | the real clock |
| `YOG_LOG` | append every decision to this file | off |

## Limits to keep in mind

The guard runs inside your agent's process. It stops the model from running a tool it should not, but code that controls the process could bypass it. For strong isolation, run the tools in a separate service that holds the credentials, with the guard in front.
