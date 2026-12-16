# 2. Rules

A rule gives a name to an idea, so you can write it once and use it everywhere: "staff means an admin or an owner", "a production database is one marked production".

> [!TIP]
> **In this lesson** you will write rules, learn how AND and OR work in YOG, and see how variables connect conditions. About 7 minutes.

## The idea

A rule has a **head** (the line ending in `:`) and a **body** (the indented lines below it). It means: *the head is true whenever every line of the body is true.*

```yog
fact role(alice, admin)
fact role(carol, owner)
fact role(dave, intern)

rule is_staff(Person):
    role(Person, admin)

rule is_staff(Person):
    role(Person, owner)

query is_staff(Who)
```

- **AND**: lines in one body must *all* be true.
- **OR**: two rules with the same head mean *either one* is enough. Here someone is staff if they are an admin, or if they are an owner.

Running it finds alice and carol, not dave.

## Variables connect conditions

The same variable in two places must have the same value. That is how conditions talk to each other:

```yog
fact works_in(alice, platform)
fact works_in(bob, payments)
fact owns(platform, database_1)
fact owns(payments, database_2)

rule can_reach(Person, DB):
    works_in(Person, Team)
    owns(Team, DB)

query can_reach(alice, Which)
```

YOG first finds alice's team (`Team` becomes `platform`), then looks for what `platform` owns. The answer is `database_1`. `Team` never appears in the head; it only links the two lines.

## Rules in a decision

Rules matter because decisions can use them. You will learn `allow` properly in the next lesson, but here is a preview:

```yog
fact role(alice, admin)
fact role(carol, owner)
fact role(dave, intern)

rule is_staff(Person):
    role(Person, admin)

rule is_staff(Person):
    role(Person, owner)

allow can_view_logs(User, Log):
    is_staff(User)

# alice can_view_logs app_log -> ALLOW
# carol can_view_logs app_log -> ALLOW
# dave can_view_logs app_log -> DENY
```

## Try it

Save the last example as `rules.yog` and ask about dave:

```sh
yogc check rules.yog dave can_view_logs app_log --trace
```

The trace shows YOG trying both `is_staff` rules for dave, failing both, and answering DENY.

## Common mistakes

**A head variable the body never mentions.** Every variable in a rule's head must get its value from the body:

```yog error=unbound_head_variable
fact role(alice, admin)

rule is_staff(Person):
    role(Someone, admin)
```

`Person` is never given a value, so YOG refuses the rule ([details](/docs/help/errors#unbound-head-variable)).

**A rule that uses itself.** YOG does not allow rules that depend on themselves, directly or through other rules. That keeps every answer finite and fast:

```yog error=rule_cycle
fact manages(alice, bob)

rule above(A, B):
    manages(A, B)
    above(B, A)
```

See [rule cycles](/docs/help/errors#rule-cycle) for how to write a fixed number of levels instead.

## What you learned

- `rule head(...):` + indented body: the head holds when all body lines hold (AND).
- Several rules with the same head: any one is enough (OR).
- A shared variable links conditions together.

## Next

Now use rules to make decisions with [allow and deny](/docs/learn/allow-and-deny).
