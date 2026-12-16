# Safe file paths

Keep an agent's file tools inside one folder, and away from secrets even inside it.

## The pattern

```yog
version 2
input arg(text, any)

# Never: secrets, wherever they are
deny run_tool(Agent, Tool):
    in(Tool, read_file, write_file)
    arg("path", P)
    matches(P, "(?i)(^|/)(\.env|\.ssh|id_rsa|\.git)(/|$)")

# Read anything in the workspace
allow run_tool(Agent, read_file):
    arg("path", P)
    under(P, "/workspace")

# Write only in the output folder
allow run_tool(Agent, write_file):
    arg("path", P)
    under(P, "/workspace/out")

# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/src/app.py"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "write_file", "args": {"path": "/workspace/src/app.py"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "write_file", "args": {"path": "/workspace/out/report.md"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/.ssh/id_rsa"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/../../etc/shadow"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/.github/ci.yml"}} -> ALLOW
```

## Why `under` and not `starts_with`

- `starts_with(P, "/workspace")` accepts `/workspace/../../etc/shadow` and `/workspace-old/secret`.
- `under(P, "/workspace")` cleans away `.` and `..` first and compares whole folder names, so both are refused.

## What the caller must do first

`under` works on the text it is given. It does **not** follow symlinks, decode `%2e%2e`, treat `\` as a separator, or ignore case. Before sending a path, the program around the agent should:

1. Turn it into an absolute path.
2. Resolve symlinks (for example `os.path.realpath`), so a link inside the workspace cannot point outside it.
3. On Windows, convert `\` to `/` and pick one letter case.
4. Send the result in `args`, never through `--context` text.

## Next

[URLs and networks](/docs/guides/urls).
