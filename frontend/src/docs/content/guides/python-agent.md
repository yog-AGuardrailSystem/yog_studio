# Guard a Python agent

Agents built on a function-calling API (an OpenAI-style `tools=[...]` list) call your Python functions when the model asks. Put a YOG check in the one place every call passes through.

## With YOG Studio

Upload the agent file. Studio finds the functions named in the `tools` list, and the patch adds `@yog_guard("<tool>")` above each one, exactly as for [MCP servers](/docs/guides/mcp-server).

## By hand: one dispatcher

Most agents have a single loop that turns the model's tool call into a function call. Check there:

```python
import json, subprocess

TOOLS = {"get_weather": get_weather, "send_email": send_email}

def decide(tool: str, args: dict) -> str:
    request = {"actor": "agent", "action": "run_tool", "resource": tool, "args": args}
    p = subprocess.run(["yogc", "check-json", "policy.yog", "-"], input=json.dumps(request),
                       capture_output=True, text=True, timeout=5)
    try:
        return json.loads(p.stdout)["decision"]
    except (ValueError, KeyError):
        return "DENY"                      # an error is always a DENY

def run_tool_call(name: str, args: dict):
    decision = decide(name, args)
    if decision == "ALLOW":
        return TOOLS[name](**args)
    if decision == "REQUIRE_APPROVAL":
        return {"error": "This action needs a person's approval."}
    return {"error": "This action is not allowed."}
```

Return the refusal to the model as the tool's result. The model sees that the action was blocked and can tell the user, instead of the program crashing.

## A matching policy

```yog
version 2
input arg(text, any)

allow run_tool(Agent, get_weather):
    arg("city", C)

require_approval run_tool(Agent, send_email):
    arg("to", To)
    not ends_with(To, "@example.com")

allow run_tool(Agent, send_email):
    arg("to", To)
    ends_with(To, "@example.com")
    obligation audit("email", To)

# {"actor": "agent", "action": "run_tool", "resource": "get_weather", "args": {"city": "Pune"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "send_email", "args": {"to": "team@example.com"}} -> ALLOW
# {"actor": "agent", "action": "run_tool", "resource": "send_email", "args": {"to": "x@attacker.test"}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "run_tool", "resource": "delete_all", "args": {}} -> DENY
```

## Performance

Starting `yogc` costs a few milliseconds per call, which is small next to a model call. For many calls, keep one `yogc batch-json` process open and write one request per line; it answers one result per line.
