# Glossary

Every YOG word in one sentence.

| Word | Meaning |
|---|---|
| **action** | What the actor wants to do; the name of a decision, such as `can_delete` or `run_tool`. |
| **actor** | Who is asking: an agent, a user or a service. The first argument of a decision. |
| **allow** | A decision clause that permits an action when its body holds. |
| **argument** | A value inside the brackets of an atom: `alice` and `admin` in `role(alice, admin)`. |
| **atom** | A predicate name with arguments, such as `role(User, admin)`. |
| **body** | The indented lines under a head; all must hold. |
| **built-in** | A test provided by YOG: `in`, `matches`, `glob`, `under`, `starts_with`, `ends_with`, `contains`, `cidr`. |
| **clause** | One `rule`, `allow`, `deny` or `require_approval` statement: a head plus a body. |
| **compile** | Read and check a policy before it can answer anything. |
| **constant** | A fixed value: a lowercase name, a quoted string, a number or `true`/`false`. |
| **context** | Facts that come with one request, such as the current hour. |
| **decision** | The answer: ALLOW, DENY or REQUIRE_APPROVAL. |
| **default deny** | When no rule allows a request, the answer is DENY. |
| **deny** | A decision clause that forbids an action; it beats allow and require_approval. |
| **deterministic** | The same policy and request always give the same answer. |
| **enforcement point** | The program around the agent that asks YOG and carries out the answer. |
| **evaluation error** | A problem while answering one request; always treated as DENY. |
| **fact** | A statement of something true, written in the policy or sent with a request. |
| **fail closed** | On any error, refuse. |
| **ground** | Containing no variables. Facts must be ground. |
| **head** | The first line of a clause, ending in `:`. |
| **input** | A predicate whose facts arrive with each request, declared with `input`. |
| **negation as failure** | `not p(...)` holds when `p(...)` cannot be found. |
| **obligation** | A duty attached to an ALLOW or REQUIRE_APPROVAL that the enforcement point must carry out. |
| **policy** | A YOG file: facts plus rules plus decisions. |
| **predicate** | The name of a relationship, such as `role`; `role/2` means role with two arguments. |
| **query** | A question in a policy, answered by `yogc run`. |
| **reason** | The part of an answer that names the clause that decided it. |
| **require_approval** | A decision clause that asks for a person's approval before the action runs. |
| **resource** | What the action is done to. The second argument of a decision. |
| **rule** | A clause that defines a new predicate from others. |
| **trace** | The step-by-step record of how the engine reached an answer. |
| **variable** | A capitalised word that stands for any value, such as `User`. |
| **wildcard** | `_`: matches anything and is not remembered. |
| **yogc** | The YOG engine's command-line program. |
