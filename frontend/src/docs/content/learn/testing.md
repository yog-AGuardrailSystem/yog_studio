# 10. Testing your policy

A policy is code, and code needs tests. The good news: because YOG is deterministic, a test that passes once passes every time.

> [!TIP]
> **In this lesson** you will check a policy against a list of requests, read a trace, and learn the commands you will use every day. About 7 minutes.

## Decide what should happen first

Before you test, write down requests and the answer you expect, including the ones that should be denied. The denials matter most: a policy that allows everything passes every "should be allowed" test.

```yog
fact role(alice, admin)
fact role(bob, developer)
fact environment(database_1, production)

allow can_delete(User, DB):
    role(User, admin)

allow can_delete(User, DB):
    role(User, developer)
    not environment(DB, production)

# alice can_delete database_1 -> ALLOW
# bob can_delete database_2 -> ALLOW
# bob can_delete database_1 -> DENY
# mallory can_delete database_2 -> DENY
```

## Check many requests at once

Put one request per line in a file, `requests.txt`:

```text
alice can_delete database_1
bob can_delete database_2
bob can_delete database_1
mallory can_delete database_2
```

and send them all in one go:

```sh
yogc batch policy.yog < requests.txt
```

`yogc` prints one answer and reason per request, in order. Compare them with what you wrote down. For JSON requests, `yogc batch-json` reads one JSON request per line and prints one JSON result per line.

## Read a trace

When an answer surprises you, add `--trace`:

```sh
yogc check policy.yog bob can_delete database_1 --trace
```

The trace lists each condition YOG tried, in order, and whether it held. Look for the first line where it did something you did not expect.

## Questions about facts and rules

`query` lines (lesson 1) are handy for checking the facts and rules your decisions depend on:

```yog
fact role(alice, admin)
fact role(bob, developer)

rule is_admin(Person):
    role(Person, admin)

query is_admin(alice)
query is_admin(bob)
```

`yogc run policy.yog` prints `TRUE` for alice and `FALSE` for bob.

> [!NOTE]
> Use `check`, `batch` or `check-json` for **decisions**. They apply the full DENY > REQUIRE_APPROVAL > ALLOW order. A `query` only asks whether something can be proven.

## The commands you will use

| Command | What it does |
|---|---|
| `yogc validate POLICY` | compile only; reports the first error |
| `yogc check POLICY ACTOR ACTION RESOURCE` | one decision |
| `yogc check-json POLICY REQUEST.json` | one decision from a JSON request |
| `yogc batch POLICY` | many decisions, one per line on standard input |
| `yogc explain POLICY` | a summary of what the policy can decide |
| `yogc run POLICY` | answer every `query` in the file |

Run `yogc` with no arguments to see every command and option.

## Testing in Studio

In the Studio Workbench, write `# -> DENY` (or `ALLOW`) after a `query` line to turn it into a test that runs as you type. Studio's scenario tests do the same for a whole table of requests, and the Test Strength tool tells you whether your tests would notice if a rule were broken.

## Try it

In the example policy, delete the `not environment(DB, production)` line. Run the batch again: bob may now delete the production database, and your expected list shows the mistake straight away.

## What you learned

- Write expected answers first, especially denials.
- `yogc batch` checks a whole list; `--trace` explains one answer.
- Use decisions (`check`) to test decisions, and `query` to test facts and rules.

## Next

Put it all together: [guard a smart home](/docs/learn/smart-home).
