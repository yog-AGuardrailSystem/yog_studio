# Roles and permissions

Role-based access control: people have roles, roles have permissions, and senior roles include junior ones.

## Roles and permissions as facts

Keep "who has which role" and "which role may do what" as separate facts. Then adding a person or a permission is one line, and the decision rule never changes.

```yog
fact has_role(alice, admin)
fact has_role(bob, editor)
fact has_role(carol, viewer)

fact permits(viewer, read)
fact permits(editor, read)
fact permits(editor, write)
fact permits(admin, read)
fact permits(admin, write)
fact permits(admin, delete)

rule may(User, Op):
    has_role(User, Role)
    permits(Role, Op)

allow read(User, Doc):
    may(User, read)

allow write(User, Doc):
    may(User, write)

allow delete(User, Doc):
    may(User, delete)

# carol read report -> ALLOW
# carol write report -> DENY
# bob write report -> ALLOW
# bob delete report -> DENY
# alice delete report -> ALLOW
```

## Inherited roles

YOG has no recursion, so role inheritance is written out for the number of levels you have. Two levels cover "admin includes editor includes viewer":

```yog
fact has_role(alice, admin)
fact has_role(bob, editor)

fact includes(admin, editor)
fact includes(editor, viewer)

fact permits(viewer, read)
fact permits(editor, write)
fact permits(admin, delete)

rule acts_as(User, Role):
    has_role(User, Role)

rule acts_as(User, Role):
    has_role(User, Senior)
    includes(Senior, Role)

rule acts_as(User, Role):
    has_role(User, Senior)
    includes(Senior, Middle)
    includes(Middle, Role)

allow read(User, Doc):
    acts_as(User, Role)
    permits(Role, read)

allow delete(User, Doc):
    acts_as(User, Role)
    permits(Role, delete)

# alice read report -> ALLOW
# bob read report -> ALLOW
# bob delete report -> DENY
# alice delete report -> ALLOW
```

Alice is an admin; admin includes editor, which includes viewer, so the third `acts_as` rule gives her `read`. For deeper trees, add one more rule per level, or have your directory service send the flattened roles as request facts.

## Exceptions

Take a permission away from one person with a deny rule; it beats every allow:

```yog
fact has_role(bob, editor)
fact permits(editor, write)
fact on_leave(bob)

allow write(User, Doc):
    has_role(User, Role)
    permits(Role, write)

deny write(User, Doc):
    on_leave(User)

# bob write report -> DENY
```

## For agents

Give the agent its own role (`fact has_role(agent, assistant)`) with the smallest set of permissions it needs, rather than letting it act as the user who launched it.
