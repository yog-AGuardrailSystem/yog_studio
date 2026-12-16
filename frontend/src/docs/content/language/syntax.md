# Syntax

The exact spelling rules of YOG 1.0, language version 2. If you are new to YOG, [Learn YOG](/docs/learn/facts) covers the same ground with examples.

## Files and lines

- A policy is a UTF-8 text file, usually named `something.yog`.
- Statements are separated by line breaks (`\n` or `\r\n`). There is no `;`.
- Blank lines are ignored. `#` starts a comment that runs to the end of the line.

## Bodies and indentation

`rule`, `allow`, `deny` and `require_approval` end their head with `:` and continue with an indented **body**:

```yog
fact role(alice, admin)

allow can_read(User, File):
    role(User, admin)
```

- Indent with spaces, never tabs. Every line of one body uses the same indentation (4 spaces is usual).
- A body has at least one line. Each line is one **goal**.

## Words

| Kind | Rule | Examples |
|---|---|---|
| Identifier (a name, also called a constant) | starts with a lowercase letter; then letters, digits, `_` and `.` | `alice`, `can_delete`, `app.yaml` |
| Variable | starts with an uppercase letter | `User`, `DB`, `X1` |
| Wildcard | a single `_`; matches anything and never binds | `_` |
| String | `"..."` on one line; no escape sequences, so it cannot contain `"` | `"hello world"`, `"/etc/passwd"` |
| Integer | optional `-`, then digits; signed 64-bit | `42`, `-7` |
| Boolean | `true` or `false` | `true` |

An identifier and a string with the same characters are the **same value**: `alice` equals `"alice"`. A word such as `_tool` (underscore then lowercase) is an identifier, not a variable.

## Reserved words

`version input fact rule allow deny require_approval query not obligation true false`

The built-in predicate names `in matches glob under starts_with ends_with contains cidr` cannot be used for your own facts or rules.

## Operators

`==` `!=` `<` `<=` `>` `>=`. There is no `=` on its own, and no arithmetic.

## Types

| Type | Values | Compared with |
|---|---|---|
| text | identifiers and strings | all six operators (byte order for `<` `>`) |
| int | 64-bit signed integers | all six operators |
| bool | `true`, `false` | `==` and `!=` only |

Values of different types are never equal, and comparing them is an evaluation error. `true` is not `1`, and `3` is not `"3"`.

## Next

[Statements](/docs/language/statements): what each kind of line means.
