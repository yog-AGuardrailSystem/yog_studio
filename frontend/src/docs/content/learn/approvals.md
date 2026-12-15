# 9. Approvals and obligations

Not every request is a clear yes or no. YOG has a third answer, **REQUIRE_APPROVAL**, for "a person must say yes first", and **obligations**, for "yes, but you must also do this".

> [!TIP]
> **In this lesson** you will write a `require_approval` rule, attach obligations to an allow, and read them in the result. About 8 minutes.

## A third answer

```yog
version 2
input arg(text, any)

allow run_tool(Agent, shell):
    arg("command", C)
    starts_with(C, "ls ")
    obligation audit("shell", C)

require_approval run_tool(Agent, shell):
    arg("command", C)
    contains(C, "rm ")

deny run_tool(Agent, shell):
    arg("command", C)
    contains(C, "rm -rf /")

# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"command": "ls -la"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"command": "rm notes.txt"}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"command": "rm -rf /"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"command": "ls x; rm y"}} -> REQUIRE_APPROVAL
```

- Listing files is allowed.
- Removing a file needs a person to approve it.
- Wiping the disk is always denied: deny beats approval.
- `ls x; rm y` matches both the allow and the approval rule. Approval beats allow, so a person is asked.

The full order is: **DENY, then REQUIRE_APPROVAL, then ALLOW, then default DENY**.

YOG does not ask anyone itself. It answers REQUIRE_APPROVAL (exit code 4 from `yogc`), and the program around the agent pauses, asks a person, and only runs the tool if they agree.

## Obligations: "yes, and..."

An `obligation` line inside an `allow` (or `require_approval`) rule attaches a duty to the answer. It is not a condition; it never makes a rule fail. When that rule wins, the obligation comes back with the result:

```sh
yogc check-json shell.yog ls.json
```

```json
{"decision":"ALLOW","reason":"allow clause at line 4 matched","matched_line":4,"policy_version":2,"obligations":[{"name":"audit","args":["shell","ls -la"]}]}
```

The program around the agent must carry out every obligation (here: write an audit record) and **must refuse the action if it cannot**, for example because it does not recognise the obligation's name. YOG never performs obligations itself.

Obligations can use any variable the rule has found, like `C` above. Common uses: `audit(...)`, `notify(...)`, `rate_limit(Agent, 10)`, `max_output_bytes(4096)`, `redact_fields("ssn")`.

## Try it

Save the example as `shell.yog` and send the command `rm -rf /tmp/cache`. You might expect REQUIRE_APPROVAL, but the answer is DENY: the text `rm -rf /tmp/cache` contains `rm -rf /`. Text checks are literal, so always test them with real examples.

## Common mistake

Putting an obligation in a deny rule. A DENY has no duties attached; there is nothing to carry out:

```yog error=obligation_not_allowed
version 2
input arg(text, any)

deny run_tool(Agent, shell):
    arg("command", C)
    contains(C, "sudo")
    obligation audit("blocked", C)
```

See [obligation not allowed](/docs/help/errors#obligation-not-allowed). If you want to log every denial, the program around the agent can do that for every DENY.

## What you learned

- `require_approval` rules answer REQUIRE_APPROVAL: a person must agree first.
- The order is DENY > REQUIRE_APPROVAL > ALLOW > default DENY.
- `obligation name(...)` in an allow or approval rule attaches a duty the caller must perform.

## Next

[Testing your policy](/docs/learn/testing), so you know it does what you meant.
