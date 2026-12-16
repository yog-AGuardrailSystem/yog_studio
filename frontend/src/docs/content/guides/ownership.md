# Owners and resources

"You may only change what you own" is the most common rule after roles. Compare the request's actor with the resource's owner.

## Owners as facts

```yog
fact owner(doc_1, alice)
fact owner(doc_2, bob)
fact has_role(dana, admin)

allow edit(User, Doc):
    owner(Doc, User)

allow edit(User, Doc):
    has_role(User, admin)

# alice edit doc_1 -> ALLOW
# alice edit doc_2 -> DENY
# dana edit doc_2 -> ALLOW
```

`owner(Doc, User)` uses the request's actor directly: the rule only holds when the document's owner is the person asking.

## Owners from the request

When ownership lives in your database, send it with the request instead of copying every document into the policy:

```yog
version 2
input env(text, any)

allow edit(User, Doc):
    env("owner", Owner)
    User == Owner

# {"actor": "alice", "action": "edit", "resource": "doc_9", "env": {"owner": "alice"}} -> ALLOW
# {"actor": "alice", "action": "edit", "resource": "doc_9", "env": {"owner": "bob"}} -> DENY
# {"actor": "alice", "action": "edit", "resource": "doc_9"} -> DENY
```

If the caller forgets to send the owner, the allow cannot match and the answer is DENY.

> [!WARNING]
> The program that builds the request must look the owner up itself. Never take "who owns this" from the agent or from the content it read.

## Shared with

```yog
fact owner(doc_1, alice)
fact shared(doc_1, bob, read)

allow read(User, Doc):
    owner(Doc, User)

allow read(User, Doc):
    shared(Doc, User, read)

# bob read doc_1 -> ALLOW
# carol read doc_1 -> DENY
```
