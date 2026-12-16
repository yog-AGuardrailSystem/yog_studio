# Engine benchmarks

How fast a YOG decision is, measured by the YOG engine team, with the results reported as measured, including where a competitor wins. Source: the engine repository's `docs/BENCHMARKS.md` (Apache-2.0).

> [!WARNING]
> **Measured before the fact index.** The cross-engine numbers below were taken before the engine gained a first-argument fact index. That index speeds up exactly the default-deny and join paths where YOG lost, so these rows are a historical lower bound on YOG 1.0, not a current comparison. A rerun is tracked by the engine team.

## How it was measured

- Engines are compared only inside the **same language runtime**, in process: YOG's Python binding against Casbin (both CPython), YOG's Rust wrapper against the Cedar Rust SDK, YOG's Go binding against OPA's Go SDK (asymmetric: only YOG crosses a C boundary).
- A deterministic generated workload in three sizes, from 20 users and 30 resources up to 2,000 users and 1,000 resources, with policies every engine can express.
- Windows 11, release builds, 10 runs × 500 calls, pinned to one CPU. The figures are median microseconds per decision (p50).

## Python runtime: YOG vs Casbin

| Corpus | Request | YOG-Python | Casbin |
|---|---|---:|---:|
| small | admin allow | 8.7 | 132.7 |
| small | unmapped deny | 12.5 | 197.7 |
| large | admin allow | 8.7 | 132.4 |
| large | team join allow | 133.6 | 150.9 |
| large | unmapped deny | 358.9 | 1,373.3 |

Within CPython, YOG was faster on every row.

## Rust runtime: YOG vs Cedar

| Corpus | Request | YOG-Rust | Cedar SDK |
|---|---|---:|---:|
| small | admin allow | 1.8 | 10.9 |
| small | unmapped deny | 5.4 | 8.7 |
| medium | unmapped deny | 34.1 | 8.7 |
| large | admin allow | 1.8 | 10.5 |
| large | team join allow | 121.8 | 10.4 |
| large | unmapped deny | 344.8 | 8.8 |

**This is the important negative result.** Cedar's decision cost stayed almost constant (about 8 to 11 µs) at every size, while YOG's default-deny and join paths grew with the number of facts. On the large corpus Cedar was **40× faster** on deny and 12× faster on the team join. YOG won only the first-match (admin) path. No general "YOG is faster than Cedar" claim is made.

## What this means for agents

An agent policy usually has tens of rules and a handful of facts per request. At that size a decision takes a few microseconds, far below the cost of the model call it guards. The large-corpus rows matter if you load thousands of facts into one policy; there, send only the facts a request needs.
