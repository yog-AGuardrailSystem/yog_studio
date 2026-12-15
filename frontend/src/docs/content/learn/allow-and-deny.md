# 3. Allow and deny

This is where YOG makes decisions. An `allow` rule says when an action is permitted; a `deny` rule says when it is forbidden. When both match, deny wins.

> [!TIP]
> **In this lesson** you will write decisions, learn the three-step order YOG follows, and see why "default deny" keeps you safe. About 8 minutes.

## The shape of a decision

```text
allow ACTION(Actor, Resource):
    condition
    condition
```

- The head names the **action** and always has exactly two arguments: the **actor** and the **resource** from the request.
- The body is a list of conditions, exactly like a rule's body.
- `deny` has the same shape.

When you run `yogc check policy.yog alice can_delete database_1`, YOG fills `Actor` with `alice` and `Resource` with `database_1`, and checks the body.

## How YOG decides

YOG always follows the same order:

1. If **any deny** rule for the action holds → **DENY**.
2. Otherwise, if any `require_approval` rule holds → **REQUIRE_APPROVAL** (lesson 9).
3. Otherwise, if **any allow** rule holds → **ALLOW**.
4. Otherwise → **DENY**. This is **default deny**.

The order of rules in your file never matters. A deny at the bottom still beats an allow at the top.

## Example: broad allow, narrow deny

The usual way to write a policy: allow the normal case, then add deny rules for the exceptions.

```yog
fact role(alice, admin)
fact role(bob, developer)
fact role(carol, developer)
fact environment(database_1, production)
fact environment(database_2, staging)
fact on_call(carol)

# Developers and admins may delete databases...
allow can_delete(User, DB):
    role(User, developer)

allow can_delete(User, DB):
    role(User, admin)

# ...but only admins and the on-call developer may touch production.
deny can_delete(User, DB):
    environment(DB, production)
    not role(User, admin)
    not on_call(User)

# alice can_delete database_1 -> ALLOW
# bob can_delete database_2 -> ALLOW
# bob can_delete database_1 -> DENY
# carol can_delete database_1 -> ALLOW
# eve can_delete database_2 -> DENY
```

- Bob may delete staging, but the deny rule stops him on production.
- Carol is on call, so the deny rule does not match her.
- Eve has no role. No allow matches, so default deny answers.

## Try it

Save the example as `decide.yog` and ask about bob:

```sh
yogc check decide.yog bob can_delete database_1
```

```text
DENY|deny clause at line 16 matched
```

The reason names the deny rule (it starts on line 16). Now ask for a summary of everything the policy can decide:

```sh
yogc explain decide.yog
```

## An action no rule mentions

If you ask about an action the policy has no rule for at all, the answer is DENY with a reason that says so:

```yog
fact role(alice, admin)

allow can_read(User, File):
    role(User, admin)

# alice can_read report -> ALLOW
# alice can_write report -> DENY
```

That protects you from typos in the request, such as `can_raed`.

## Common mistake

Using one name for two jobs. A predicate is either data (`fact`), a `rule`, or a decision (`allow`/`deny`), never two of them:

```yog error=predicate_role_conflict
fact can_delete(alice, database_1)

allow can_delete(User, DB):
    can_delete(User, DB)
```

Give the fact its own name, such as `may_delete`. See [predicate role conflict](/docs/help/errors#predicate_role_conflict).

## What you learned

- `allow` and `deny` heads are `action(Actor, Resource)`.
- DENY beats REQUIRE_APPROVAL beats ALLOW, and nothing matching means DENY.
- Write a broad allow, then narrow it with deny rules.

## Next

The deny rule above used `not`. Learn exactly how it works in [Saying "not"](/docs/learn/not).
