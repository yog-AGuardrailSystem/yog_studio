# Limits

Every limit below turns into an **evaluation error** when exceeded, and an error is always treated as DENY. Limits protect the program that embeds YOG: a hostile policy or request cannot make it run forever or use unbounded memory.

## Per decision (defaults)

| Limit | Default |
|---|---|
| Evaluation steps | 1,000,000 |
| Proof depth | 256 |
| Solutions per query | 100,000 |
| Wall clock | 10 seconds (checked every 1,024 steps) |
| Evaluator memory | 64 MiB |
| Obligations | 256 |

Programs that use the C API can change the first five with `yog_set_limits` before sharing a compiled policy between threads.

## Per policy

| Limit | Value |
|---|---|
| Constants | 65,536 |
| Predicates | 4,096 |
| Clauses | 65,536 |
| Queries | 4,096 |
| Arguments per atom | 64 |
| Goals per clause | 256 |

## Per JSON request

| Limit | Value |
|---|---|
| Size | 1 MiB |
| Nesting | 16 levels |
| Values | 20,000 |
| Facts produced | 4,096 |
| Facts in the `facts` list | 1 to 16 arguments each |

The JSON loader also rejects `null`, numbers with a fraction or exponent, integers outside 64 bits, arrays inside arrays, arrays of objects, duplicate keys, invalid UTF-8, NUL characters and unknown top-level fields.

## Built-ins

| Built-in | Limit |
|---|---|
| `matches` | pattern 256 bytes, text 4,096 bytes |
| `under` | 128 segments, 4,096 bytes |

## Next

[Version 1 and version 2](/docs/language/versions).
