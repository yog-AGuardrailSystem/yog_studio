# A tour of YOG Studio

YOG Studio is the website you are on. It makes YOG usable by people who do not want to write YOG by hand. You bring an AI agent; Studio helps you write, test and apply a policy for it. Nothing you upload is ever run: Studio only reads the code.

Open it with the **Open Studio** button at the top of any page.

## The five stages

### 1. Upload your agent

Upload a Python file that defines an agent's tools: an MCP server (functions marked `@mcp.tool()`) or an agent with an OpenAI-style `tools=[...]` list. Studio reads the code without running it and shows:

- what kind of file it is, how sure it is, and the exact lines that told it;
- every tool, with its parameters and a hint about what it touches (files, network, deletes).

If Studio cannot tell what the file is, it says so and lets you pick the tools yourself. It never guesses silently.

### 2. Write rules in plain English

Type what you want, the way you would say it:

> The agent may never unlock the door between 11pm and 6am.

Studio finds similar example policies (you see which ones), and a language model drafts YOG from your sentence, your tools and those examples.

### 3. Review and approve

The draft is never used until you approve it. Before you do, Studio shows you:

- the YOG it wrote;
- the engine's verdict: the draft must compile and pass every check, and if it does not, Studio feeds the error back and tries again (up to three times);
- a plain-English reading of what the policy actually says, written from the YOG, not from your sentence.

You can **Approve**, **Edit** or **Reject**. This step can never be skipped.

### 4. Test it

Studio generates scenarios (requests the agent might make, each with the answer you would expect) and runs them through the engine. You get a table: green for ALLOW, red for DENY, each with the reason and a full trace. You can add your own scenarios.

### 5. Patch your agent

Studio shows a side-by-side diff of your agent's code with a check added before every tool runs. It changes only what it must, and you download the patched file. [What the patch does](/docs/studio/runtime).

## The device simulator

The [device simulator](/docs/studio/device) is a pretend smart home (a door lock, a thermostat, a water valve) driven by an agent. Ask the agent to unlock the door at 3am and you see YOG answer DENY, the door stay locked, and the reason on screen.

## Seventeen tools

Beyond the five stages, Studio has tools for writing, understanding, testing, shipping and operating policies: a Workbench with a live compiler, a policy map, a gap analyzer, a red-team generator, an audit log and more. [See them all](/docs/studio/overview).

## The rule Studio follows

**The language model drafts, the engine verifies, and you approve.** A model can make mistakes, so Studio never lets one write a policy that goes live on its own.

## Next

Learn the language Studio writes, starting with [Facts](/docs/learn/facts).
