# 5. Numbers and comparisons

Comparisons let a rule check limits: a temperature range, a spending cap, a clearance level.

> [!TIP]
> **In this lesson** you will compare numbers and names, and learn what happens when the types do not match. About 6 minutes.

## The operators

| Operator | Means |
|---|---|
| `==` | equal |
| `!=` | not equal |
| `<` `<=` | less than, less than or equal |
| `>` `>=` | greater than, greater than or equal |

Numbers are whole numbers (no decimals), from about minus to plus nine quintillion.

## Example

```yog
fact clearance(alice, 3)
fact clearance(bob, 1)
fact level(report_pdf, 2)
fact level(backup_tar, 3)
fact size_mb(report_pdf, 12)
fact size_mb(backup_tar, 900)

allow can_download(User, File):
    clearance(User, C)
    level(File, L)
    C >= L
    size_mb(File, S)
    S <= 100

# alice can_download report_pdf -> ALLOW
# alice can_download backup_tar -> DENY
# bob can_download report_pdf -> DENY
```

- Alice's clearance (3) covers the report (level 2) and it is small enough.
- The backup is too big (900 MB), even though alice's clearance covers it.
- Bob's clearance (1) is below the report's level (2).

A comparison only uses values that earlier lines have already found: `C` and `L` come from the `clearance` and `level` lines above it.

## Comparing names

`==` and `!=` work on names too, and `<` `>` compare text in alphabetical (byte) order:

```yog
fact owner(report_pdf, alice)

allow can_share(User, File):
    owner(File, Owner)
    User == Owner

# alice can_share report_pdf -> ALLOW
# bob can_share report_pdf -> DENY
```

## Types must match

A number is never equal to a name, and `3` is not `"3"`. Comparing a number with text is not false; it is an **error**, and an error is always treated as DENY:

```yog
fact clearance(alice, 3)
fact level(secret_plan, high)

allow can_download(User, File):
    clearance(User, C)
    level(File, L)
    C >= L

# alice can_download secret_plan -> ERROR
```

YOG says "cannot compare a string with an integer". `yogc check` exits with code 2, and any program using YOG must treat that as DENY. Errors never allow anything.

`true` and `false` are values too, but they have no order: compare them only with `==` and `!=`.

## Try it

Change `S <= 100` to `S <= 1000` in the first example. Alice can now download the backup.

## Common mistake

Writing a single `=`:

```yog error=unexpected_character
fact clearance(alice, 3)

allow can_download(User, File):
    clearance(User, C)
    C = 3
```

YOG has no `=` on its own. Use `==` to compare. Studio's Workbench offers a one-click fix ([details](/docs/help/errors#unexpected-character)).

## What you learned

- `== != < <= > >=` compare numbers and names.
- The values must come from earlier lines.
- Mixing types is an error, and errors mean DENY.

## Next

So far everything came from facts in the policy. Real requests carry data of their own: [Requests with data](/docs/learn/inputs).
