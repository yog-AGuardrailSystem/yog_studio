# Translator benchmark

How well YOG Studio turns English rules into correct YOG. The method is fixed; the live numbers are not in yet.

## What is measured

Each benchmark item has an English rule, the tools it is about, a correct ("gold") policy written by a person, and a set of requests.

- **Syntax-valid %**: the generated policy compiles.
- **Semantically correct %**: the generated policy gives the **same decision as the gold policy on every request**. Matching text is not required, only matching behaviour.
- Average repair rounds used, and the kinds of failure.
- Each measured with and without the repair loop (up to three attempts).

Rules are written by team members, not by the model being tested.

## Status

> [!NOTE]
> **The translator has not yet been benchmarked with a live language model.** The only full run so far used an offline stand-in that copies the nearest example; it measures the harness, not translation quality, and is not quoted as evidence.

## Retrieval (measured)

The step before translation, finding similar example policies, has been measured with the Gemini embedding model on 109 examples, each queried with a held-out paraphrase:

| Metric | Result |
|---|---|
| Correct example ranked first | 97.2% (106 of 109; 95% CI 92.2 to 99.1) |
| Correct example in the top 3 | 100% (109 of 109) |
| Mean reciprocal rank | 0.986 |
| Hard paraphrases, ranked first | 93.3% (28 of 30) |

## Why it is safe even without the number

Whatever the translator's accuracy, its output cannot go live on its own: every draft must compile, is read back in plain English from the YOG itself, is tested on scenarios, and needs a person's approval.
