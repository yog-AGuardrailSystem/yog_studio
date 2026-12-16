# Grammar

The whole of YOG 1.0 (language version 2) in one place. Lines are significant: `NEWLINE`, `INDENT` and `DEDENT` come from the line structure, as in Python.

```text
policy      = { NEWLINE } [ version ] { statement }
version     = "version" INT NEWLINE

statement   = input | fact | clause | query
input       = "input" IDENT "(" type { "," type } ")" NEWLINE
type        = "text" | "int" | "bool" | "any"
fact        = "fact" atom NEWLINE                    (* ground: no VAR, no "_" *)
query       = "query" atom NEWLINE
clause      = kind atom ":" NEWLINE INDENT goal { goal } DEDENT
kind        = "rule" | "allow" | "deny" | "require_approval"

goal        = ( atom
              | "not" atom
              | term cmpop term
              | "obligation" atom ) NEWLINE
cmpop       = "==" | "!=" | "<" | "<=" | ">" | ">="

atom        = IDENT "(" term { "," term } ")"
term        = VAR | "_" | IDENT | STRING | INT | "true" | "false"
```

## Tokens

```text
IDENT   = lowercase letter, then { letter | digit | "_" | "." }   (and not a reserved word)
VAR     = uppercase letter, then { letter | digit | "_" | "." }
STRING  = '"' { any character except '"' and newline } '"'
INT     = [ "-" ] digit { digit }                                 (signed 64-bit)
comment = "#" to end of line
```

## Notes

- Decision heads (`allow`, `deny`, `require_approval`) have exactly two arguments.
- The left side of a comparison is a variable or a literal.
- Built-in calls are ordinary atoms whose name is a built-in.
- `obligation` goals are only legal in `allow` and `require_approval` bodies.

The engine team's specification is the authority; where this page and the engine disagree, the engine's conformance tests decide.

## Next

Back to [Syntax](/docs/language/syntax), or see the [guides](/docs/guides/roles) for complete patterns.
