# Studio REST API

YOG Studio's web interface is built on a JSON API under `/api`. You can call it directly, for example to check a policy from a script. Every request and response is JSON.

> [!NOTE]
> The API serves the Studio interface. It may change between versions, it has no authentication, and the public demo site isolates each visitor's data. For production enforcement use `yogc` or the C API.

## Check a request

```http
POST /api/check
{"policy": "fact role(alice, admin)\nallow can_x(U, R):\n    role(U, admin)\n",
 "actor": "alice", "action": "can_x", "resource": "db", "context": []}
```

returns `{"decision": "ALLOW", "reason": "...", "trace": [...]}`. `context` is a list of facts such as `"hour(now, 3)"`.

## Endpoints

| Area | Endpoints |
|---|---|
| Engine | `POST /api/check`, `POST /api/compile` (tokens, AST, diagnostics), `POST /api/compile/c-ir`, `POST /api/compile/c-lexer`, `GET /api/info` |
| Agent analysis | `POST /api/analyze`, `POST /api/analyze/upload`, `GET /api/agents`, `GET /api/agents/{name}` |
| English to YOG | `POST /api/retrieve`, `POST /api/translate`, `POST /api/translate/start`, `GET /api/translate/{job_id}`, `POST /api/translate/{job_id}/cancel`, `GET /api/examples` |
| Review | `GET /api/readback`, `POST /api/policies/approve`, `POST /api/policies/reject`, `GET /api/policies`, `GET /api/policies/{policy_id}` |
| Testing | `POST /api/evaluate` |
| Patching | `POST /api/modify`, `POST /api/modify/bundle` |
| Device simulator | `GET /api/device/state`, `POST /api/device/command`, `POST /api/device/clock`, `POST /api/device/reset`, `POST /api/device/demo` |
| Studio tools | `/api/studio/why`, `/map`, `/gaps`, `/redteam`, `/mutation`, `/replay`, `/templates`, `/versions`, `/audit`, `/sdk/runtime`, `/sdk/try`, `/export`, `/scorecard` |
| Downloads | `GET /api/downloads`, `GET /api/downloads/{name}` |
| Benchmark | `GET /api/benchmark/latest`, `GET /api/benchmark/list` |

Errors come back as HTTP 4xx with a `detail` message. An engine problem during a check is reported as a DENY with the reason, never as an ALLOW.
