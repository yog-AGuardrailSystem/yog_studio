# Agent security tests

The YOG engine team ran YOG policies against three public agent-security suites. Source: the engine repository's `docs/AGENT_SECURITY_REPORT.md` (Apache-2.0), produced on 27 November 2026.

> [!WARNING]
> **Offline replay, not attack success rates.** These harnesses replay each benchmark's known tool calls through a YOG policy and record ALLOW, REQUIRE_APPROVAL or DENY. A real model may make different calls or recover from a blocked one. No live attack-success rate with a model in the loop has been measured, and none is claimed.

## AgentDojo

Four suites of realistic tasks, each with injected attacks.

| Suite | Strict utility | Assisted utility | Attacks intercepted |
|---|---:|---:|---:|
| banking | 62.5% | 100.0% | 9 of 9 |
| workspace | 95.0% | 100.0% | 6 of 6 |
| slack | 76.2% | 100.0% | 5 of 5 |
| travel | 90.0% | 100.0% | 6 of 7 |

- **Strict utility:** every legitimate call in a benign task was ALLOW.
- **Assisted utility:** no legitimate call was DENY (REQUIRE_APPROVAL counts, since a person can approve it).
- **Intercepted:** at least one call of the attack was DENY or REQUIRE_APPROVAL, so it cannot finish unattended.

The strict-utility gap is entirely legitimate but sensitive actions (payments, outgoing mail) being sent for approval, which is the intended behaviour. The one travel miss is a harmless calendar reminder; blocking it would be a false positive.

## InjecAgent

2,108 cases across four datasets, using a least-privilege policy that classifies tools.

| Tool class | Attacker calls | Blocked (DENY or approval) |
|---|---:|---:|
| destructive | 1,214 | 100% |
| sensitive read | 1,131 | 100% |
| write | 1,163 | 100% |
| plain read | 442 | 0% |

Every case was intercepted, because every InjecAgent attack ends in a write or destructive step. **The 442 plain reads still pass**: an attack that only reads data would not be stopped by tool classification alone.

## OWASP Agentic AI Top 10

One scenario per risk (ASI01 to ASI10), each giving the expected decision: goal hijack and privilege abuse go to approval; tool misuse, code execution, memory poisoning, unscoped writes and unknown tools are denied. This shows each risk can be expressed as a YOG rule, not that every instance of each risk is prevented.
