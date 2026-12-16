# Guard an MCP server

An MCP server exposes tools to AI agents. This guide puts a YOG check in front of every tool, so a tool body only runs when the policy allows it.

## The quick way: YOG Studio

1. Open Studio and upload your server file. Studio recognises `@mcp.tool()` and `@server.tool()` functions and lists every tool with its parameters.
2. Write your rules in plain English, review the YOG Studio drafts, and approve it.
3. Run the scenario tests.
4. Download the patched server. Studio adds one import and one decorator per tool, and nothing else:

```python
from yog_runtime import yog_guard

@mcp.tool()
@yog_guard("unlock_door")
def unlock_door(door_id: str) -> str:
    ...
```

5. Put `yog_runtime.py`, `yog.py` and your approved `policy.yog` next to the server (the Export Pack tool downloads them together) and run it as before.

Before the tool body runs, `yog_guard` asks YOG `can_unlock_door(agent, front_door)` with the current hour, day and the call's arguments as context facts. A DENY raises `YogDenied`, and the tool never runs. [The patched agent](/docs/studio/runtime) explains every setting.

## By hand, with yogc

If you prefer to call the engine yourself, check each call with a JSON request before running the tool:

```python
import json, subprocess

def allowed(tool: str, args: dict) -> bool:
    request = {"actor": "agent", "action": "run_tool", "resource": tool, "args": args}
    p = subprocess.run(["yogc", "check-json", "policy.yog", "-"], input=json.dumps(request),
                       capture_output=True, text=True, timeout=5)
    return p.returncode == 0          # 0 = ALLOW; 3 DENY, 4 approval, anything else = error, all refused

@mcp.tool()
def read_file(path: str) -> str:
    if not allowed("read_file", {"path": path}):
        raise PermissionError("blocked by policy")
    ...
```

Treat every exit code except 0 as "do not run". For REQUIRE_APPROVAL (exit code 4), pause and ask a person instead of refusing outright if your app has a way to do that.

## Where the guard runs matters

A guard inside the same process as the agent can, in principle, be skipped by code the agent controls. For strong enforcement, run the tools in a separate process that holds the credentials, and let the agent reach them only through that guarded process.
