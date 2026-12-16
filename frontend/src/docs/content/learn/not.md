# 4. Saying "not"

`not` turns a condition around: `not suspended(User)` holds when YOG cannot find that the user is suspended.

> [!TIP]
> **In this lesson** you will use `not`, understand what "cannot find" means, and learn the one ordering rule `not` needs. About 5 minutes.

## The idea

```yog
fact role(alice, member)
fact role(bob, member)
fact suspended(bob)

allow can_login(User, App):
    role(User, member)
    not suspended(User)

# alice can_login portal -> ALLOW
# bob can_login portal -> DENY
```

Alice is a member and YOG finds no `suspended(alice)` fact, so she may log in. Bob is suspended.

## "Not found" means "not true"

`not` does not mean "proven false". It means **YOG could not find it**. If you forget to add a fact, `not` will happily say it is absent.

That is exactly why YOG is built around default deny. Use `not` to *narrow* things down (inside allow rules, or to make exceptions to a deny), and think carefully before you use a `not` to *open* something up.

## The ordering rule

Every variable inside a `not` must already have a value from an earlier line. YOG has to know *who* it is checking:

```yog error=unbound_in_not
fact role(alice, member)
fact suspended(bob)

allow can_login(User, App):
    not suspended(Someone)
    role(User, member)
```

`Someone` has no value when `not` runs, so YOG refuses the policy ([details](/docs/help/errors#unbound-in-not)). Variables from the head (`User`, `App`) always have values, so `not suspended(User)` is fine anywhere in the body.

## Try it

Save the first example, then add `fact suspended(alice)` and check alice again. The answer becomes DENY without touching the rule.

## What you learned

- `not condition` holds when YOG cannot find the condition.
- Missing facts look the same as false facts, so prefer `not` for narrowing.
- Variables inside `not` must be set by an earlier line or the head.

## Next

[Numbers and comparisons](/docs/learn/comparisons): limits, ranges and equality.
