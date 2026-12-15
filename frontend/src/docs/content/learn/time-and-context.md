# 8. Time and context

"No unlocking the door at night." "Only in the test environment." Rules like these depend on facts that change with every request. YOG never reads a clock or looks anything up; the caller sends those facts with the request.

> [!TIP]
> **In this lesson** you will write a time-window rule, send context facts, and learn why allow rules are safer than deny rules when context might be missing. About 8 minutes.

## Why YOG has no clock

If YOG read the time itself, the same request could get different answers, and tests could not be repeated. So time is just another input: the program around the agent works out the hour and sends it.

## A time window

```yog
version 2
input hour(text, int)

allow unlock_door(Agent, Door):
    hour(now, H)
    H >= 6
    H < 23

# agent unlock_door front_door | hour(now, 14) -> ALLOW
# agent unlock_door front_door | hour(now, 3) -> DENY
# agent unlock_door front_door -> DENY
```

`input hour(text, int)` declares an `hour` fact that comes with each request: a text label and a whole number. Send it with `--context`:

```sh
yogc check door.yog agent unlock_door front_door --context "fact hour(now, 3)"
```

```text
DENY|default deny: no allow clause was satisfied
```

Look at the last expected result above: with **no hour at all**, the answer is still DENY, because the allow rule needs an hour to match. Missing information closes the door.

> [!WARNING]
> `--context` text is for values *your own program* builds, like the hour. Facts are split at every `;`, so never paste text from a user, a web page or a model into it. Use a [JSON request](/docs/learn/inputs) for those.

## Allow rules fail closed, deny rules fail open

Here is the same idea written as a deny rule:

```yog
version 2
input hour(text, int)
fact trusted(agent)

allow unlock_door(Agent, Door):
    trusted(Agent)

deny unlock_door(Agent, Door):
    hour(now, H)
    H < 6

# agent unlock_door front_door | hour(now, 3) -> DENY
# agent unlock_door front_door | hour(now, 14) -> ALLOW
# agent unlock_door front_door -> ALLOW
```

It works when the hour is sent. But if the caller forgets to send it, the deny rule cannot match, and the door opens.

**Rule of thumb:** when a safety rule depends on context, write it as a condition of the `allow` rule, so that missing context means DENY.

## Context in a JSON request

With JSON, put environment details in `env` and the time in `now` (seconds since 1970):

```yog
version 2
input env(text, any)

allow deploy(Agent, Service):
    env("stage", Stage)
    in(Stage, "dev", "test")

# {"actor": "agent", "action": "deploy", "resource": "web", "env": {"stage": "test"}} -> ALLOW
# {"actor": "agent", "action": "deploy", "resource": "web", "env": {"stage": "prod"}} -> DENY
```

YOG has no arithmetic, so it cannot turn `now` into an hour. Send the hour (or the day of the week) as its own value, worked out by the caller.

## Try it

Save the first example as `door.yog` and try the hours 5, 6, 22 and 23. Which are allowed? (6 to 22.)

## Common mistake

Declaring an input but sending the wrong type. `hour` was declared as `(text, int)`, so `fact hour(now, three)` is a type error, and an error means DENY:

```yog
version 2
input hour(text, int)

allow unlock_door(Agent, Door):
    hour(now, H)
    H >= 6

# agent unlock_door front_door | hour(now, three) -> ERROR
```

## What you learned

- YOG has no clock: time and context come with the request.
- `input` declares context facts; `--context "fact ..."` or JSON sends them.
- Put safety conditions inside `allow` rules so missing context means DENY.

## Next

Sometimes the right answer is "ask a person". [Approvals and obligations](/docs/learn/approvals).
