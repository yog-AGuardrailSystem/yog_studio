# Your first policy

In five minutes you will write a policy, ask the engine about it, and get a real ALLOW and a real DENY. You need `yogc` [installed](/docs/getting-started/install). If you would rather not install anything yet, use the **Open in Workbench** button on the example below; it runs the same engine in your browser.

## 1. Write the policy

Create a file called `policy.yog` and paste this in:

```yog
# Who works here
fact role(alice, admin)
fact role(bob, developer)

# Which databases hold real customer data
fact environment(database_1, production)
fact environment(database_2, staging)

# Admins may delete databases
allow can_delete(User, DB):
    role(User, admin)

# Developers may delete staging databases
allow can_delete(User, DB):
    role(User, developer)
    environment(DB, staging)

# alice can_delete database_1 -> ALLOW
# bob can_delete database_2 -> ALLOW
# bob can_delete database_1 -> DENY
```

What each part means:

- Lines that start with `#` are comments. YOG ignores them.
- `fact` lines state things that are true.
- An `allow` rule says when an action is permitted. The first line (the **head**) names the action and who and what it is about. The indented lines below (the **body**) are conditions, and *all* of them must be true.
- Two `allow` rules for the same action mean "either one is enough".
- Words that start with a capital letter (`User`, `DB`) are **variables**: they stand for whatever actor and resource are in the request.

## 2. Check that it compiles

```sh
yogc validate policy.yog
```

```text
ok: policy.yog
```

If you made a typo, `yogc` prints the line and column and what it expected. The [error messages page](/docs/help/errors) explains every message.

## 3. Ask a question

```sh
yogc check policy.yog alice can_delete database_1
```

```text
ALLOW|allow clause at line 10 matched
```

The answer is on the left of the `|`. On the right is the reason: which rule decided it.

Now ask about bob and the production database:

```sh
yogc check policy.yog bob can_delete database_1
```

```text
DENY|default deny: no allow clause was satisfied
```

No rule allows it, so the answer is DENY. You did not have to write a rule to forbid it. That is **default deny**, and it is the most important idea in YOG.

## 4. See why

Add `--trace` to see each step the engine took:

```sh
yogc check policy.yog bob can_delete database_1 --trace
```

The trace lists every condition the engine tried and whether it held. When an answer surprises you, the trace shows exactly where your rules and your expectations part ways.

## 5. Use the exit code in a script

`yogc` also answers with its exit code, so a shell script or a program can act on it without reading the text:

| Exit code | Meaning |
|---|---|
| 0 | ALLOW |
| 3 | DENY |
| 4 | REQUIRE_APPROVAL |
| 1 | the policy does not compile |
| 2 | a usage or file error |

```sh
if yogc check policy.yog bob can_delete database_1 > /dev/null; then
  echo "go ahead"
else
  echo "blocked"
fi
```

## What you learned

- A policy is facts plus rules.
- `allow` rules permit; everything else is denied.
- `yogc check POLICY ACTOR ACTION RESOURCE` asks a question and prints the answer and the reason.

## Next

[Learn YOG](/docs/learn/facts) step by step, starting with facts. Or see how [YOG Studio](/docs/getting-started/studio-tour) writes policies like this one for you.
