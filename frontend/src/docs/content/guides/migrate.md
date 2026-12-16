# Move a policy to version 2

Version 1 policies keep working in YOG 1.0, so there is no rush. Move when you want typed inputs, JSON requests, approvals or built-ins.

## Before

A typical version 1 policy reads context through placeholder facts:

```yog
fact role(agent, assistant)
fact hour(placeholder, 0)
fact arg(placeholder, placeholder, 0)

allow can_set_thermostat(Actor, Room):
    role(Actor, assistant)
    arg(set_thermostat, temperature, T)
    T >= 16
    T <= 28

deny can_set_thermostat(Actor, Room):
    hour(now, H)
    H < 6

# agent can_set_thermostat living_room | arg(set_thermostat, temperature, 21); hour(now, 9) -> ALLOW
# agent can_set_thermostat living_room | arg(set_thermostat, temperature, 35); hour(now, 9) -> DENY
# agent can_set_thermostat living_room | arg(set_thermostat, temperature, 21); hour(now, 3) -> DENY
```

## After

```yog
version 2
input arg(text, any)
input env(text, any)

fact role(agent, assistant)

allow can_set_thermostat(Actor, Room):
    role(Actor, assistant)
    arg("temperature", T)
    T >= 16
    T <= 28
    env("hour", H)
    H >= 6

# {"actor": "agent", "action": "can_set_thermostat", "resource": "living_room", "args": {"temperature": 21}, "env": {"hour": 9}} -> ALLOW
# {"actor": "agent", "action": "can_set_thermostat", "resource": "living_room", "args": {"temperature": 35}, "env": {"hour": 9}} -> DENY
# {"actor": "agent", "action": "can_set_thermostat", "resource": "living_room", "args": {"temperature": 21}, "env": {"hour": 3}} -> DENY
# {"actor": "agent", "action": "can_set_thermostat", "resource": "living_room", "args": {"temperature": 21}} -> DENY
```

## The steps

1. Add `version 2` as the first line.
2. Replace each placeholder fact with an `input` declaration. For JSON requests use the standard ones: `input arg(text, any)`, `input env(text, any)`, `input state(text, any)`, `input now(int)`.
3. Rewrite the lookups to the JSON shape: `arg(set_thermostat, temperature, T)` becomes `arg("temperature", T)`.
4. Consider turning context-dependent deny rules into conditions of the allow rule, so missing context means DENY (the last request above). See [Time and context](/docs/learn/time-and-context#allow-rules-fail-closed-deny-rules-fail-open).
5. `yogc validate` the new file.
6. Run the same list of requests through the old and the new policy and compare every answer before you switch.

## Next

Back to [Language reference](/docs/language/versions), or see the [yogc command line](/docs/tools/yogc).
