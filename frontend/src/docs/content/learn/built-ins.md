# 7. Checking text, paths and addresses

Agent requests are full of text: file paths, URLs, commands, IP addresses. YOG's built-in checks test that text safely.

> [!TIP]
> **In this lesson** you will use the eight built-ins and learn which one fits which job. About 10 minutes.

## The eight built-ins

| Built-in | True when | Typical use |
|---|---|---|
| `in(X, a, b, c)` | `X` is one of the listed values | an allow-list of tools or hosts |
| `starts_with(T, S)` | text `T` begins with `S` | URL schemes, command names |
| `ends_with(T, S)` | `T` ends with `S` | file extensions |
| `contains(T, S)` | `S` appears anywhere in `T` | a forbidden word |
| `matches(T, Pattern)` | the regular expression matches somewhere in `T` | file names, formats |
| `glob(T, Pattern)` | the whole of `T` matches a `*` / `?` pattern | simple name patterns |
| `under(Path, Folder)` | the path is the folder or inside it, after cleaning up `..` | keeping an agent in one folder |
| `cidr(IP, Network)` | the IP address is inside the network | blocking internal addresses |

Built-ins only test values; they never produce them. Every argument must already have a value.

## Keep an agent inside a folder

Use `under`, not `starts_with`, for paths. `under` understands `..`, so a sneaky path cannot climb out:

```yog
version 2
input arg(text, any)

deny run_tool(Agent, read_file):
    arg("path", P)
    matches(P, "(^|/)\.env$")

allow run_tool(Agent, read_file):
    arg("path", P)
    under(P, "/workspace")

# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/notes.txt"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/../etc/passwd"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/app/.env"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspaces/x"}} -> DENY
```

- `/workspace/../etc/passwd` starts with `/workspace/`, but `under` cleans it to `/etc/passwd`, which is outside.
- `/workspaces/x` is not under `/workspace`: `under` compares whole folder names.
- The deny rule blocks any file called `.env`, wherever it is. In the pattern, `\.` means a real dot and `$` means "at the end".

## Allow-lists and networks

```yog
version 2
input arg(text, any)

allow fetch(Agent, Url):
    arg("host", H)
    in(H, "api.github.com", "pypi.org")
    arg("url", U)
    starts_with(U, "https://")

deny fetch(Agent, Url):
    arg("ip", IP)
    cidr(IP, "10.0.0.0/8")

# {"actor": "agent", "action": "fetch", "resource": "web", "args": {"host": "pypi.org", "url": "https://pypi.org/simple", "ip": "151.101.0.223"}} -> ALLOW
# {"actor": "agent", "action": "fetch", "resource": "web", "args": {"host": "evil.example", "url": "https://evil.example", "ip": "203.0.113.9"}} -> DENY
# {"actor": "agent", "action": "fetch", "resource": "web", "args": {"host": "pypi.org", "url": "https://pypi.org", "ip": "10.1.2.3"}} -> DENY
```

The last request names a trusted host, but its address is on the internal network, so the deny rule stops it.

## Choosing the right check

- Paths → `under`. Never `starts_with`.
- A fixed list → `in`.
- Extensions → `ends_with`.
- Anything with structure → `matches` (patterns run in linear time, so a hostile pattern cannot freeze the engine).
- IP addresses → `cidr`. It understands IPv4 and IPv6.

The [built-ins reference](/docs/language/built-ins) has the exact rules for each, including the regular-expression syntax.

## Try it

Open the first example in the Workbench or save it, and try the path `/workspace/./notes.txt`. `under` cleans away the `./`, so it is allowed.

## Common mistake

Calling a built-in before its values are known:

```yog error=unbound_in_builtin
version 2
input arg(text, any)

allow run_tool(Agent, read_file):
    under(P, "/workspace")
    arg("path", P)
```

`P` has no value yet when `under` runs. Swap the two lines ([details](/docs/help/errors#unbound-in-builtin)).

## What you learned

- Built-ins test text, paths and addresses; all their arguments need values first.
- `under` for paths, `in` for lists, `cidr` for networks, `matches` for patterns.

## Next

[Time and context](/docs/learn/time-and-context): rules that depend on when and where.
