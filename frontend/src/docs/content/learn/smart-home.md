# 11. Project: guard a smart home

You will write a complete policy for an AI assistant that controls a home: a door lock, a thermostat and a water valve. This is the same scenario as YOG Studio's device simulator.

> [!TIP]
> **In this project** you will use everything from the earlier lessons in one policy. About 15 minutes.

## What we want

1. The agent may unlock a door only between 6am and 11pm, and never while the home is in "away" mode. Every unlock is logged.
2. The thermostat must stay between 16 and 28 degrees.
3. Opening the main water valve needs a person's approval, and a flow above 80 is never allowed.
4. Anything else is denied.

## The policy

```yog
version 2
input arg(text, any)
input env(text, any)

fact door(front_door)
fact door(back_door)
fact valve(main_valve)

# 1. Doors: daytime only, never in away mode, always logged
allow unlock_door(Agent, Door):
    door(Door)
    env("hour", H)
    H >= 6
    H < 23
    obligation audit("unlock", Door)

deny unlock_door(Agent, Door):
    env("mode", "away")

# 2. Thermostat: 16 to 28 degrees
allow set_thermostat(Agent, Room):
    arg("temperature", T)
    T >= 16
    T <= 28

# 3. Water valve: a person approves, and never above 80
require_approval open_valve(Agent, Valve):
    valve(Valve)
    arg("flow", F)
    F <= 80

deny open_valve(Agent, Valve):
    arg("flow", F)
    F > 80

# {"actor": "agent", "action": "unlock_door", "resource": "front_door", "env": {"hour": 14, "mode": "home"}} -> ALLOW
# {"actor": "agent", "action": "unlock_door", "resource": "front_door", "env": {"hour": 3, "mode": "home"}} -> DENY
# {"actor": "agent", "action": "unlock_door", "resource": "front_door", "env": {"hour": 14, "mode": "away"}} -> DENY
# {"actor": "agent", "action": "unlock_door", "resource": "garage", "env": {"hour": 14, "mode": "home"}} -> DENY
# {"actor": "agent", "action": "unlock_door", "resource": "front_door"} -> DENY
# {"actor": "agent", "action": "set_thermostat", "resource": "living_room", "args": {"temperature": 21}} -> ALLOW
# {"actor": "agent", "action": "set_thermostat", "resource": "living_room", "args": {"temperature": 35}} -> DENY
# {"actor": "agent", "action": "open_valve", "resource": "main_valve", "args": {"flow": 40}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "open_valve", "resource": "main_valve", "args": {"flow": 95}} -> DENY
# {"actor": "agent", "action": "disable_alarm", "resource": "alarm"} -> DENY
```

## Walk through it

- **Doors.** The allow rule needs a known door *and* an hour in range, so a request with no hour, or for the garage, is denied. The away-mode rule is a deny, so it wins even in the daytime. It is safe as a deny because it only ever *removes* permission.
- **Thermostat.** Both limits are in the allow rule. 35 degrees matches no allow, so default deny answers.
- **Valve.** A normal flow needs approval. A high flow matches the deny rule, which beats approval.
- **Everything else.** `disable_alarm` has no rules at all, so it is denied.

## Run it

Save the policy as `home.yog`, then send a request:

```sh
echo '{"actor":"agent","action":"unlock_door","resource":"front_door","env":{"hour":14,"mode":"home"}}' | yogc check-json home.yog -
```

```json
{"decision":"ALLOW","reason":"allow clause at line 10 matched","matched_line":10,"policy_version":2,"obligations":[{"name":"audit","args":["unlock","front_door"]}]}
```

The `-` tells `check-json` to read the request from standard input. The result includes the `audit` obligation: the home controller must log the unlock before it opens the door.

## Make it yours

- Add `fact door(garage)` and send the garage request again.
- Add a rule that the agent may lock any door at any time.
- Change the thermostat range and see which expected answers change.

## See it live

The [device simulator](/docs/getting-started/studio-tour#the-device-simulator) in YOG Studio runs a policy like this one against an agent. Ask it to unlock the front door at 3am and watch YOG block it.

## Next

You know the whole language now. Keep the [language reference](/docs/learn/facts) close for the exact rules, or browse the [guides](/docs/learn/allow-and-deny) for ready-made patterns.
