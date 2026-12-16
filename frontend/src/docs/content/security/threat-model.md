# Threat model

What YOG is designed to stop, and what it is not.

## The setting

An AI agent proposes tool calls. A guard asks YOG about each call and enforces the answer. The model, and anything the model has read (web pages, email, files, other agents' messages), is **untrusted**. The policy, the engine and the program that builds requests are **trusted**.

## In scope: YOG helps here

| Threat | How YOG helps |
|---|---|
| Prompt injection asks for a harmful tool call | the call is checked against rules the model cannot change |
| The agent calls a tool nobody planned for | default deny |
| A dangerous argument (a path outside the workspace, an internal IP, `rm -rf /`) | built-ins test arguments; deny wins |
| A risky but legitimate action (a payment, an email to a stranger) | `require_approval` puts a person in the loop |
| A crafted value tries to inject a fact | JSON values never pass through policy text |
| A hostile policy or request tries to exhaust the engine | no recursion, linear-time regex, resource limits |
| An evaluation error becomes an accidental yes | fail closed: errors are DENY |

## Out of scope: other controls are needed

| Threat | Why YOG cannot stop it alone |
|---|---|
| The guard is skipped | YOG decides; enforcement is the caller's job. Code inside the agent's process may bypass an in-process guard. |
| Wrong facts from the caller | YOG trusts the request it is given. Look owners, hours and IPs up from trusted sources. |
| A harmful action that the policy allows | a policy only encodes what you wrote. Test it, red-team it, review it. |
| Data leaking through allowed reads | a per-call decision does not see the whole conversation unless the caller sends that history as facts or state. |
| A tampered policy file | protect the file; Studio's runtime can pin its SHA-256 (`YOG_POLICY_SHA256`); the engine team's platform signs policy bundles. |
| Side channels, the operating system, the hardware | outside the engine. |

## Studio specifically

- Uploaded agent code is analysed with Python's `ast` module and is **never executed**.
- A language model only drafts policies. A draft must compile and be approved by a person before it is used.
- Studio has no authentication; the public demo isolates each visitor's data. Do not upload code you are not allowed to share.
