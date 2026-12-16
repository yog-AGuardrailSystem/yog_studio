# C API

Embed the engine directly in a C or C++ program (or any language with a C foreign-function interface). The API is declared in `include/api/yog.h` in the engine repository.

## A complete example

```c
#include <stdio.h>
#include <string.h>
#include "api/yog.h"

int main(void) {
    const char *policy =
        "fact role(alice, admin)\n"
        "allow can_delete(User, DB):\n"
        "    role(User, admin)\n";
    YogError error;
    YogResult result;

    Yog *yog = yog_compile(policy, strlen(policy), &error);
    if (yog == NULL) {
        fprintf(stderr, "line %d: %s\n", error.line, error.message);
        return 1;
    }
    if (yog_check(yog, "alice", "can_delete", "database_1", NULL, false, &result, &error)) {
        printf("%s: %s\n", yog_decision_name(result.decision), result.reason);
        yog_result_free(&result);
    } else {
        printf("error (treat as DENY): %s\n", error.message);
    }
    yog_free(yog);
    return 0;
}
```

Build it together with the engine sources (`SOURCES` lists them): `cc -std=c11 -I src -I include $(cat SOURCES) example.c -o example`.

## The main functions

| Function | Purpose |
|---|---|
| `Yog *yog_compile(source, length, &error)` | compile a policy; NULL and `error` on failure |
| `void yog_free(yog)` | release a compiled policy |
| `bool yog_check_json(yog, json, length, trace, &result, &error)` | decide a [JSON request](/docs/tools/json) |
| `bool yog_check(yog, actor, action, resource, context, trace, &result, &error)` | decide with a text context (trusted callers only) |
| `void yog_result_free(&result)` | release everything inside a result |
| `char *yog_result_to_json(yog, &result)` | a result as JSON; free with `yog_string_free` |
| `char *yog_error_to_json(&error)` | an error as JSON |
| `yog_set_limits` / `yog_get_limits` | the five evaluation budgets (steps, depth, solutions, milliseconds, bytes) |
| `yog_version()`, `YOG_VERSION_STRING` | `"1.0.0"` |
| `yog_policy_version(yog)` | the policy's `version` (1 or 2) |
| `yog_decision_name(decision)` | `"ALLOW"`, `"DENY"` or `"REQUIRE_APPROVAL"` |

`YogResult` holds `decision` (`YOG_ALLOW`, `YOG_DENY`, `YOG_REQUIRE_APPROVAL`), `reason`, `matched_line`, the obligations and the optional trace.

## Rules

- A function that returns `false` failed. The request must be treated as **DENY**.
- A compiled `Yog` does not change after `yog_set_limits`, so it can be shared between threads.
- The core does no I/O, hashing or signing: everything it needs arrives in the call.
- Untrusted values go through `yog_check_json`, never through the text context of `yog_check`.
