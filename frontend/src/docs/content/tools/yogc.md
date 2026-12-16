# yogc command line

`yogc` is the YOG engine as one program. Every command takes the policy file first.

```text
yogc --version
yogc validate   POLICY
yogc check      POLICY ACTOR ACTION RESOURCE [--context "fact a(b); fact c(d)"] [--trace]
yogc check-json POLICY [REQUEST.json | -] [--trace]
yogc batch      POLICY [--trace]
yogc batch-json POLICY [--trace]
yogc explain    POLICY [ACTOR ACTION RESOURCE] [--context "..."]
yogc run        POLICY [--trace]
yogc ir         POLICY
```

## Exit codes

| Code | Meaning |
|---|---|
| 0 | ALLOW, or the command succeeded |
| 3 | DENY |
| 4 | REQUIRE_APPROVAL |
| 1 | the policy does not compile |
| 2 | usage error, file error, or an evaluation error (treat as DENY) |

## `validate`

Compiles the policy and runs every [compile-time check](/docs/language/compile-rules). Prints `ok: POLICY`, or the first error as `POLICY:LINE:COLUMN: error: MESSAGE` with exit code 1.

## `check`

One decision from plain arguments. Prints `DECISION|REASON`, then one `OBLIGATION|{json}` line per obligation, then the trace lines (starting with `> `) if `--trace` is given.

```sh
yogc check policy.yog alice can_delete database_1
yogc check door.yog agent unlock_door front_door --context "fact hour(now, 3)"
```

`--context` adds facts for this request only. They are split at every `;`, even inside quotes, so pass only values your own program built. Use `check-json` for anything else.

## `check-json`

One decision from a [JSON request](/docs/tools/json), read from a file or from standard input (`-` or no file). Prints one JSON result.

```sh
yogc check-json policy.yog request.json
echo '{"actor":"a","action":"run_tool","resource":"read_file","args":{"path":"/w/x"}}' | yogc check-json policy.yog -
```

A bad request prints `{"error": {...}}` and exits 2.

## `batch`

Many decisions in one process. One request per line on standard input: `actor action resource`, optionally followed by `| context facts`. One answer per request, in order.

## `batch-json`

JSON Lines in, JSON Lines out: one request per line, one result (or `{"error":...}`) per line. It never stops on a bad line, so a long-running program can keep one `yogc` open and stream requests to it.

## `explain`

Without a request: a summary of what the policy can decide (each action and the kinds of clauses for it). With `ACTOR ACTION RESOURCE`: the decision and the full trace.

## `run`

Answers every `query` in the file, printing each query and its solutions (or `-> FALSE`).

## `ir`

Prints the compiled clause table: the engine's internal form of the policy. Useful for engine work and for the Studio Compiler Explorer.
