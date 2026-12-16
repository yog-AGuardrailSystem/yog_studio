# Version 1 and version 2

YOG 1.0 understands two language versions. A policy says which one it uses with its first line.

| | Version 1 | Version 2 |
|---|---|---|
| First line | nothing (or `version 1`) | `version 2` |
| Decisions | ALLOW, DENY | ALLOW, DENY, REQUIRE_APPROVAL |
| Obligations | no | `obligation name(...)` |
| Request data | text context facts | typed `input` declarations and JSON requests |
| Built-ins | none | `in`, `matches`, `glob`, `under`, `starts_with`, `ends_with`, `contains`, `cidr` |
| Booleans | no | `true`, `false` |

## Version 1 policies still work

A policy with no `version` line and no version 2 features behaves exactly as it did before YOG 1.0. This is a version 1 policy, and it gives the same answers today:

```yog
fact role(alice, admin)
fact hour(placeholder, 0)

allow can_unlock(User, Door):
    role(User, admin)

deny can_unlock(User, Door):
    hour(now, H)
    H < 6

# alice can_unlock front_door | hour(now, 3) -> DENY
# alice can_unlock front_door | hour(now, 9) -> ALLOW
```

The `fact hour(placeholder, 0)` line exists only because version 1 has no `input`: a predicate used in a body must be defined somewhere. Version 2 replaces that trick with `input hour(text, int)`.

## Should I move to version 2?

Yes, for new policies. Typed inputs catch typos at compile time, JSON requests keep untrusted values out of policy text, and approvals and obligations let you express "ask a person" and "log this". [Move a policy to version 2](/docs/guides/migrate) walks through the change.

YOG Studio's generated policies are still version 1 today; see [Studio policy conventions](/docs/studio/conventions).

## Next

[Grammar](/docs/language/grammar).
