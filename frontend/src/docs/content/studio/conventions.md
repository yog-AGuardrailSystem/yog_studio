# Studio policy conventions

The policies YOG Studio generates follow a few fixed conventions, so the patched agent, the device simulator and the tests all agree on how a tool call becomes a YOG request.

> [!NOTE]
> Studio's generated policies are **language version 1** today: they read context through placeholder facts rather than `input` declarations. They run unchanged on YOG 1.0. Generating version 2 (with approvals and obligations) is planned.

## Names

| Thing | Convention | Example |
|---|---|---|
| Decision | `can_<tool_name>(Actor, Resource)` | `can_unlock_door(Actor, Door)` |
| Actor | the agent is `agent` unless you say otherwise | `fact role(agent, assistant)` |
| Resource | the first text argument of the call, normalised, or `item` | `front_door` |
| Hour (0 to 23) | context fact `hour(now, H)` | `hour(now, 3)` |
| Day | context fact `day(now, D)`, `mon` to `sun` | `day(now, sat)` |
| Tool argument | context fact `arg(<tool>, <param>, V)` | `arg(set_thermostat, temperature, 30)` |

## A generated policy

```yog
fact role(agent, assistant)
fact hour(placeholder, 0)
fact arg(placeholder, placeholder, 0)

allow can_unlock_door(Actor, Door):
    role(Actor, assistant)

deny can_unlock_door(Actor, Door):
    hour(now, H)
    H >= 23

deny can_unlock_door(Actor, Door):
    hour(now, H)
    H < 6

allow can_set_thermostat(Actor, Room):
    role(Actor, assistant)
    arg(set_thermostat, temperature, T)
    T >= 16
    T <= 28

# agent can_unlock_door front_door | hour(now, 3) -> DENY
# agent can_unlock_door front_door | hour(now, 14) -> ALLOW
# agent can_set_thermostat living_room | arg(set_thermostat, temperature, 22); hour(now, 14) -> ALLOW
# agent can_set_thermostat living_room | arg(set_thermostat, temperature, 35); hour(now, 14) -> DENY
```

The `placeholder` facts exist because version 1 has no `input`: every predicate used in a body must be defined somewhere. They never match a real request.

## How a call becomes facts

One function (`facts_from_call`) turns every real call into facts, in the runtime, the simulator and the evaluator alike:

- Whole numbers stay numbers; `22.0` becomes `22`; a value with a fraction (`22.5`), NaN or infinity is **refused**, so the call is denied rather than rounded.
- `true`/`false` become `1`/`0`; lists and objects become their length; `None` is skipped.
- Text becomes lowercase `snake_case` (`Front Door` → `front_door`), because an uppercase word would read as a variable.
- Text containing `/`, `\` or `..` is refused: different paths could normalise to the same name.
- `hour(now, H)` and `day(now, D)` are always added.

## Rules of thumb

- Missing context makes a `deny` rule silently not match, but makes an `allow` rule fail, so the answer is DENY. Put safety conditions in `allow` rules, or make sure the caller always sends the context.
- Write a broad `allow`, then narrow it with `deny` rules.
- OR = several clauses with the same head. AND = several lines in one body.
