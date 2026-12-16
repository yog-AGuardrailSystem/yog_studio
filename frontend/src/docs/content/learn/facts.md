# 1. Facts

Facts are how you tell YOG what is true: who has which role, which database is in production, which door is the front door.

> [!TIP]
> **In this lesson** you will write facts, ask YOG about them, and learn the difference between a name and a variable. About 5 minutes.

## The idea

A fact is one line that starts with `fact`, then a name, then some values in brackets:

```yog
fact role(alice, admin)
fact role(bob, developer)
fact team(alice, platform)
fact environment(database_1, production)
```

Read `fact role(alice, admin)` as "alice has the role admin". You choose the words. YOG does not know what `role` means; it only knows that this exact fact is true.

Some words you will meet on every page:

- `role` is a **predicate**: the name of a relationship.
- `alice` and `admin` are its **arguments**. Here there are two, so we write `role/2` ("role with two arguments").
- Everything YOG has not been told is false. YOG never assumes.

## Names and variables

This is the one rule of spelling you must remember:

| Starts with | It is | Example |
|---|---|---|
| a lowercase letter | a **name** (a fixed value) | `alice`, `database_1`, `read_file` |
| a capital letter | a **variable** (a blank to fill in) | `User`, `DB`, `X` |
| a quote | a name that may contain spaces or symbols | `"hello world"`, `"/workspace/a.txt"` |
| a digit | a whole number | `42`, `-7` |

Facts state concrete things, so they can only contain names, quoted text and numbers, never variables.

## Ask a question

A `query` asks YOG to fill in the blanks. Variables in a query mean "find me everything that fits":

```yog
fact role(alice, admin)
fact role(bob, developer)
fact role(carol, admin)

query role(alice, What)
query role(Who, admin)
```

## Try it

Save the example as `facts.yog` and run every query in it:

```sh
yogc run facts.yog
```

```text
query role(alice, What)
     What=admin
query role(Who, admin)
     Who=alice
     Who=carol
```

YOG found alice's role, and both admins. Change `role(Who, admin)` to `role(Who, manager)` and run it again: there is no such fact, so the answer is `FALSE`.

## Common mistake

Writing a capital letter in a fact. `Alice` is a variable, and a fact cannot contain a blank:

```yog error=fact_not_ground
fact role(Alice, admin)
```

YOG stops with "facts must be ground" ([what that means](/docs/help/errors#fact-not-ground)). Write `alice`, or `"Alice"` in quotes if you need the capital.

## What you learned

- `fact name(value, value)` states something true. Everything else is false.
- Lowercase = name, Capital = variable, `"quoted"` = name with any characters.
- `query` asks YOG to find the values that fit.

## Next

Facts on their own only repeat what you said. [Rules](/docs/learn/rules) let YOG work out new things from them.
