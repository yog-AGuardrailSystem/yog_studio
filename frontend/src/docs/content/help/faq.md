# FAQ

## Is YOG an AI model?

No. YOG is a small rule language and an engine that evaluates it. It never guesses; the same rules and request always give the same answer. AI only appears in YOG Studio, where a language model drafts policies that the engine checks and a person approves.

## Why not just tell the model the rules in its prompt?

A model can be talked out of its instructions: an email or web page it reads can contain text that overrides them. YOG's rules live outside the model, and the program around the agent enforces them whatever the model says.

## What happens when two rules disagree?

DENY beats REQUIRE_APPROVAL, which beats ALLOW. If nothing matches, the answer is DENY. The order of rules in the file never matters.

## What if my policy has a mistake?

Compile errors stop the policy from loading at all, so it can never allow anything. A mistake that compiles (a rule that is too broad) is a real risk, which is why Studio tests policies, red-teams them, measures test strength and asks for approval.

## Can YOG read the time, a database or a file?

No, on purpose. Evaluation has no side effects and no outside reads. The program around the agent looks things up and sends them as facts with the request.

## Do I have to learn YOG to use it?

No. YOG Studio writes the policy from plain English and explains it back in plain English. Learning YOG helps you check what it wrote; [Learn YOG](/docs/learn/facts) takes about an afternoon.

## Which engine should I use?

`yogc` or the C API in production; the Python reference engine where you cannot build C. They give the same answers.

## Does it work with LangChain, CrewAI, or my framework?

Any framework that calls Python functions can call YOG before a tool runs ([Guard a Python agent](/docs/guides/python-agent)). Studio's automatic patching currently understands MCP servers and OpenAI-style function-calling agents.

## Is it free?

Yes. The YOG engine is released under the Apache License 2.0. See [License and credits](/docs/help/license).
