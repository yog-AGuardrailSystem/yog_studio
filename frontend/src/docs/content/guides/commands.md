# Shell and SQL commands

Commands are the riskiest tool an agent can have. The safest policy allows a short list of known commands, sends the rest to a person, and blocks the destructive ones outright.

## Shell

Have the caller split the command line into the program name and the full text, and send both:

```yog
version 2
input arg(text, any)

# Read-only programs run freely, and are logged
allow run_tool(Agent, shell):
    arg("program", P)
    in(P, "ls", "cat", "grep", "git")
    arg("line", L)
    not contains(L, ">")
    obligation audit("shell", L)

# Anything else needs a person
require_approval run_tool(Agent, shell):
    arg("program", P)
    not in(P, "ls", "cat", "grep", "git")

# Never
deny run_tool(Agent, shell):
    arg("line", L)
    matches(L, "rm +-[a-zA-Z]*r[a-zA-Z]*f? +/( |$)|mkfs|dd +if=|:\(\)")

deny run_tool(Agent, shell):
    arg("program", "sudo")

# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"program": "git", "line": "git status"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"program": "cat", "line": "cat a > b"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"program": "npm", "line": "npm install"}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"program": "rm", "line": "rm -rf /"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "shell", "args": {"program": "sudo", "line": "sudo ls"}} -> DENY
```

`cat a > b` is not allowed (it writes a file) and `cat` is on the list, so the approval rule does not match either: default deny answers. Text checks on shell lines are easy to get around (`$(...)`, quotes, environment variables), so treat the allow-list as the real control and the deny patterns as a safety net.

## SQL

Allow reads of named tables; send writes for approval; block schema changes:

```yog
version 2
input arg(text, any)

allow run_tool(Agent, sql):
    arg("verb", "select")
    arg("table", T)
    in(T, "orders", "products")

require_approval run_tool(Agent, sql):
    arg("verb", V)
    in(V, "insert", "update")

deny run_tool(Agent, sql):
    arg("verb", V)
    in(V, "drop", "truncate", "alter", "grant")

# {"actor": "agent", "action": "run_tool", "resource": "sql", "args": {"verb": "select", "table": "orders"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "sql", "args": {"verb": "select", "table": "users"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "sql", "args": {"verb": "update", "table": "orders"}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "run_tool", "resource": "sql", "args": {"verb": "drop", "table": "orders"}} -> DENY
```

The caller should parse the SQL with a real parser and send the statement type and tables. A statement it cannot parse should not be sent at all; refuse it in the caller.

## Next

[Guard an MCP server](/docs/guides/mcp-server).
