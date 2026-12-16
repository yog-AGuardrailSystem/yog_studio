# What is YOG?

YOG is a small language for writing rules about what an AI agent is allowed to do. A program called the YOG engine reads your rules and answers every request with **ALLOW**, **DENY** or **REQUIRE_APPROVAL**. It gives the same answer every time, and says why.

## The problem YOG solves

AI agents can now call real tools: they read files, send email, run commands, move money and unlock doors. The model that drives an agent can be wrong or be tricked. A web page or an email can contain hidden instructions that say "delete everything" or "send the passwords to this address", and the model may follow them.

You need a check that sits between the agent and its tools and that the model cannot talk its way past. That check is YOG.

## How it works

Before an agent runs a tool, the program around it asks YOG one question:

> May this **actor** do this **action** on this **resource**?

- The **actor** is who is asking: an agent, a user, a service (`agent`, `alice`).
- The **action** is what they want to do (`unlock_door`, `read_file`).
- The **resource** is what they want to do it to (`front_door`, `report.txt`).

YOG looks at your rules and answers. The agent's program then does what the answer says: it runs the tool, refuses, or waits for a person to approve.

## A first look

Here is a complete YOG policy. Read it out loud and it almost explains itself.

```yog
fact role(alice, admin)
fact role(bob, developer)
fact environment(database_1, production)

allow can_delete(User, DB):
    role(User, admin)

deny can_delete(User, DB):
    environment(DB, production)
    not role(User, admin)

# alice can_delete database_1 -> ALLOW
# bob can_delete database_1 -> DENY
# bob can_delete database_2 -> DENY
```

- The `fact` lines state what is true: alice is an admin, bob is a developer, database_1 is in production.
- The `allow` rule says admins may delete.
- The `deny` rule says nobody but an admin may delete a production database.
- The comments at the bottom are the answers YOG gives. Bob may not delete database_2 either, even though no rule mentions it: **anything not allowed is denied**.

Every example on these pages is checked by an automated test, so the answers shown are the answers the engine really gives.

## What makes YOG different

| | |
|---|---|
| **Deterministic** | The same rules and the same request always give the same answer. No randomness, no clock, no network. |
| **Default deny** | If no rule allows something, the answer is DENY. Forgetting a rule never opens a door. |
| **DENY wins** | When an allow rule and a deny rule both match, the answer is DENY. |
| **Fail closed** | Any error (a bad request, a limit reached) is treated as DENY, never as ALLOW. |
| **Explains itself** | Every answer names the rule that decided it, and a trace shows each step. |
| **Small** | Ten keywords. You can learn the whole language in an afternoon. |

## What YOG is not

- **It does not run anything.** YOG only answers. The program around the agent must do what the answer says.
- **It is not an AI model.** There is no guessing. If you need judgement, write it as a rule or ask a person with `require_approval`.
- **It does not replace other security.** An agent should still run with as few permissions as it needs. YOG is one strong layer, not the only one.

## The pieces

- **The YOG engine** is written in C by the YOG engine team. `yogc` is its command-line program. [Install it](/docs/getting-started/install).
- **The reference engine** is a Python version of the same language, used for testing and teaching.
- **YOG Studio** (this website) helps people who do not write YOG: it reads your agent's code, turns plain English rules into YOG, tests them, and patches your agent. [Take the tour](/docs/getting-started/studio-tour).

## Next

Install `yogc`, then write [your first policy](/docs/getting-started/quickstart). If you would rather learn the language one idea at a time, start with [Facts](/docs/learn/facts).
