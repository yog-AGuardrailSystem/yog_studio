# Built-in predicates

Built-ins are pure tests over text and numbers. They never bind variables: **every argument must have a value before the call**, from the head or an earlier goal (compile rule C7). They can be negated with `not`. A wrong argument type (for example a number given to `contains`) is an evaluation error, so the request is denied.

| Built-in | True when |
|---|---|
| `in(X, V1, V2, ...)` | `X` equals one of the candidates (same type and value); at least one candidate |
| `matches(Text, Pattern)` | the regular expression matches **anywhere** in `Text` |
| `glob(Text, Pattern)` | the **whole** text matches; `*` is any run of bytes (including `/`), `?` is one byte |
| `under(Path, Prefix)` | the normalised path equals the prefix or lies below it |
| `starts_with(Text, S)` | `Text` begins with `S` (bytes) |
| `ends_with(Text, S)` | `Text` ends with `S` |
| `contains(Text, S)` | `S` occurs in `Text` |
| `cidr(Ip, Network)` | the address is inside the IPv4 or IPv6 network |

## `in`

```yog
version 2
input arg(text, any)

allow run_tool(Agent, Tool):
    in(Tool, read_file, list_dir, search)

# agent run_tool search -> ALLOW
# agent run_tool delete_file -> DENY
```

## `matches`

Regular expressions run on a linear-time engine, so no pattern can make evaluation blow up. Matching works on UTF-8 bytes and finds a match anywhere; anchor with `^` and `$`.

Supported: literals, `.`, `[abc]`, `[a-z]`, `[^...]`, `\d \w \s` and `\D \W \S` (ASCII), `\n \t \r`, `\x` for any other escaped character, groups `( )`, alternation `|`, `* + ?`, anchors `^ $`, and a leading `(?i)` for ASCII case-insensitive matching.

Not supported: `{n,m}`, lazy forms such as `*?`, nested quantifiers such as `a**`. An invalid pattern is an evaluation error. Patterns are at most 256 bytes and the text at most 4,096 bytes.

```yog
version 2
input arg(text, any)

deny run_tool(Agent, read_file):
    arg("path", P)
    matches(P, "(?i)(^|/)(\.env|id_rsa)$")

allow run_tool(Agent, read_file):
    arg("path", P)

# {"actor": "a", "action": "run_tool", "resource": "read_file", "args": {"path": "/home/x/.ENV"}} -> DENY
# {"actor": "a", "action": "run_tool", "resource": "read_file", "args": {"path": "/home/x/notes.env.txt"}} -> ALLOW
```

YOG strings have no escapes, so `"\."` reaches the regular expression exactly as written: a literal dot.

## `glob`

```yog
version 2
input arg(text, any)

allow run_tool(Agent, write_file):
    arg("path", P)
    glob(P, "/tmp/*.log")

# {"actor": "a", "action": "run_tool", "resource": "write_file", "args": {"path": "/tmp/app.log"}} -> ALLOW
# {"actor": "a", "action": "run_tool", "resource": "write_file", "args": {"path": "/tmp/app.log.bak"}} -> DENY
```

`*` crosses `/`, so `/tmp/*.log` also matches `/tmp/a/b.log`. Use `under` when folders matter.

## `under`

Both arguments are normalised the way a POSIX shell would: `.` and empty segments disappear and `..` removes the previous segment (`/..` stays at the root). The path is under the prefix when both are absolute (or both relative) and the prefix's segments are a leading run of the path's.

- `/work/a.txt` is under `/work`; `/work` is under `/work`.
- `/workshop` is **not** under `/work`.
- `/work/../etc` is **not** under `/work`.

`under` does **not** decode percent-escapes, follow symlinks, treat `\` as a separator or ignore case. The program that builds the request must do those first. Limits: 128 segments, 4,096 bytes.

## `starts_with`, `ends_with`, `contains`

Plain byte comparisons, with no normalisation and no case folding.

## `cidr`

IPv4 in dotted form without leading zeros (`10.1.2.3`), IPv6 in RFC 4291 text form (including one `::` and an IPv4 tail such as `::ffff:10.1.2.3`); no zone ids, no brackets.

```yog
version 2
input arg(text, any)

deny fetch(Agent, Url):
    arg("ip", IP)
    cidr(IP, "169.254.0.0/16")

allow fetch(Agent, Url):
    arg("ip", IP)

# {"actor": "a", "action": "fetch", "resource": "u", "args": {"ip": "169.254.169.254"}} -> DENY
# {"actor": "a", "action": "fetch", "resource": "u", "args": {"ip": "93.184.216.34"}} -> ALLOW
# {"actor": "a", "action": "fetch", "resource": "u", "args": {"ip": "not-an-ip"}} -> ALLOW
```

A malformed **address** is simply not inside any network: in the last request the deny rule does not match, so the allow wins. When a bad address must be refused, check it in the allow rule too (for example with `matches`). A malformed **network** in the policy is an evaluation error. IPv4 and IPv6 never mix.

## Next

[How decisions are made](/docs/language/decisions).
