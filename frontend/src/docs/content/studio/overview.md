# How Studio works

YOG Studio turns an AI agent and a few English sentences into a tested, approved YOG policy and a patched agent. It follows one rule throughout: **the language model drafts, the engine verifies, and you approve.**

## The five stages

| Stage | What happens | Where the decision comes from |
|---|---|---|
| 1. Upload | Studio reads your Python file with the `ast` module, never running it, and lists the tools with the evidence it used | fixed rules, no AI |
| 2. Rules | You write English; Studio retrieves similar example policies and a language model drafts YOG | the model drafts |
| 3. Review | The engine compiles the draft (up to three repair rounds), Studio writes a plain-English readback from the YOG, and you Approve, Edit or Reject | the engine checks, you decide |
| 4. Test | Generated and your own scenarios run through the engine: a red/green table with reasons and traces | the engine |
| 5. Patch | A minimal diff adds a `yog_guard` decorator to each tool function | fixed rules, no AI |

Nothing the model writes is used until it compiles **and** you click Approve.

## The seventeen tools

**Build a policy**

- **Workbench**: write YOG with a live compiler: tokens, syntax tree, errors with one-click fixes, and queries that act as tests.
- **Agent tools**: the upload-and-detect stage on its own.
- **Templates**: ready-made policies for common jobs, which you can combine.

**Understand it**

- **Why-Explainer**: why a request got its answer, as a step-by-step proof.
- **Policy Map**: every action and the rules that decide it, as a graph.
- **Gap Analyzer**: tools no rule covers, and rules that can never fire.

**Test it**

- **Scenario tests**: the red/green table from stage 4.
- **Red-Team**: generates tricky requests that try to slip through.
- **Test Strength**: breaks your policy on purpose and checks whether your tests notice.
- **Trace Replay**: replays a recorded sequence of agent tool calls against the policy.

**Ship it**

- **Patch agent**: the diff from stage 5.
- **Runtime Guard**: try the downloaded runtime against sample calls before you ship it.
- **Export Pack**: the patched agent, runtime, engine and policy in one zip.

**Operate it**

- **Device simulator**: the [smart-home demo](/docs/studio/device).
- **Audit Log**: every decision, hash-chained so tampering shows; exportable as CSV.
- **Version History**: every approved policy, with diffs and restore.
- **Scorecard**: one page summarising a policy's coverage, tests and strength.

## Where the engine runs

Studio decides with the C engine (the same one as the downloads). If the C engine is not available, Studio says so on screen; it never quietly switches engines.

## Next

[Studio policy conventions](/docs/studio/conventions).
