# 6. Requests with data

A real agent request carries details: the path of the file to read, the command to run, the temperature to set. In YOG version 2 these arrive as a JSON request, and your policy reads them through **inputs**.

> [!TIP]
> **In this lesson** you will declare an input, send a JSON request, and see how JSON turns into facts. About 8 minutes.

## Two new lines

```yog
version 2
input arg(text, any)

allow run_tool(Agent, read_file):
    arg("path", P)
    starts_with(P, "/workspace/")

# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/workspace/notes.txt"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "read_file", "args": {"path": "/etc/passwd"}} -> DENY
# {"actor": "agent", "action": "run_tool", "resource": "delete_file", "args": {"path": "/workspace/notes.txt"}} -> DENY
```

- `version 2` says the policy uses the version 2 language. It must be the first line.
- `input arg(text, any)` declares that every request may bring `arg` facts: a text key and a value of any type. Input facts come *with the request*; they are never written in the policy.
- The head `run_tool(Agent, read_file)` has a name, `read_file`, in place of a variable. This allow only applies when the resource is `read_file`.
- `starts_with` is a **built-in** check. You will meet all of them in the next lesson.

## The JSON request

Save this as `request.json`:

```json
{
  "actor": "agent",
  "action": "run_tool",
  "resource": "read_file",
  "args": { "path": "/workspace/notes.txt" }
}
```

and ask:

```sh
yogc check-json policy.yog request.json
```

```json
{"decision":"ALLOW","reason":"allow clause at line 4 matched","matched_line":4,"policy_version":2,"obligations":[]}
```

## How JSON becomes facts

YOG turns the request's data into facts before it looks at your rules:

| In the request | Becomes the fact | Declare it with |
|---|---|---|
| `"args": {"path": "/a"}` | `arg("path", "/a")` | `input arg(text, any)` |
| `"args": {"input": {"path": "/a"}}` | `arg("input.path", "/a")` | (same) |
| `"args": {"tags": ["x", "y"]}` | `arg("tags", "x")` and `arg("tags", "y")` | (same) |
| `"env": {"stage": "prod"}` | `env("stage", "prod")` | `input env(text, any)` |
| `"state": {"values": {"deletes": 3}}` | `state("deletes", 3)` | `input state(text, any)` |
| `"now": 1700000000` | `now(1700000000)` | `input now(int)` |

Nested objects join their keys with dots. JSON numbers must be whole numbers; `true` and `false` stay booleans.

The values never pass through policy text, so a value full of quotes, semicolons or newlines cannot sneak in a fake fact. **Always use JSON for anything that came from a user, a web page or a model.**

## Strict on purpose

An unknown top-level field is an error, not a silent default. A typo like `arg` instead of `args` must not quietly change the answer:

```yog
version 2
input arg(text, any)

allow run_tool(Agent, read_file):
    arg("path", P)

# {"actor": "agent", "action": "run_tool", "resource": "read_file", "arg": {"path": "/x"}} -> ERROR
```

As always, an error means DENY.

## Try it

Change the path in `request.json` to `/etc/passwd` and run `check-json` again. The decision is DENY and `yogc` exits with code 3.

## Common mistake

Using `arg` without declaring it. Inputs must be declared, so that a typo in a predicate name is caught when you compile, not when an agent is waiting:

```yog error=undefined_predicate
version 2

allow run_tool(Agent, read_file):
    arg("path", P)
```

Add `input arg(text, any)` under `version 2` ([details](/docs/help/errors#undefined-predicate)).

## What you learned

- `version 2` first, then `input name(types)` for data that comes with each request.
- `yogc check-json POLICY REQUEST.json` sends a JSON request and prints a JSON result.
- `args`, `env`, `state` and `now` become `arg`, `env`, `state` and `now` facts.

## Next

[Checking text, paths and addresses](/docs/learn/built-ins) with YOG's built-in checks.
