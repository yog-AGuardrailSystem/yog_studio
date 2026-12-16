# Python reference engine

The reference engine is a complete YOG implementation in one Python file, `yog_ref.py` (vendored in Studio as `engine/yog_ref.py`). It defines the language's behaviour: the C engine is tested against it. It needs no build step, so it is handy for teaching, tests and scripts.

## Use it

```python
import yog_ref as yog

source = open("policy.yog", encoding="utf-8").read()
engine = yog.Engine(yog.Parser(yog.tokenize(source)).parse())   # raises yog.YogError if it does not compile

result = engine.check("alice", "can_delete", "database_1")
print(result["decision"], result["reason"])

# a JSON request, exactly like `yogc check-json`
print(yog.check_json(engine, {
    "actor": "agent", "action": "run_tool", "resource": "read_file",
    "args": {"path": "/workspace/notes.txt"},
}))
```

| Call | Returns |
|---|---|
| `tokenize(source)` | the token list |
| `Parser(tokens).parse()` | the program (raises `YogError`) |
| `Engine(program)` | runs every compile-time check, then is ready to decide |
| `engine.check(actor, action, resource, context=None)` | `{"decision", "reason", "trace", "obligations"}` |
| `check_json(engine, request)` | the JSON result, or `{"error": ...}` |
| `load_policy(path)` | compile a file in one step |

## From the command line

```sh
python yog_ref.py policy.yog          # answer the queries in the file, then a short built-in demo
python yog_ref.py policy.yog --trace
```

## Reference or C?

Both give the same answers; the engine team checks that with differential tests. The C engine is much faster and is what YOG Studio and the downloads use. Use the Python engine where a C build is not possible.
