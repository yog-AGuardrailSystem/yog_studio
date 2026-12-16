# Changelog

## December 2026: YOG 1.0 in Studio

**Engine (YOG 1.0.0, engine commit c68b262)**

- Language version 2: `version`, typed `input` declarations, JSON requests, `require_approval`, `obligation`, `true`/`false`.
- Built-ins: `in`, `matches` (linear-time regular expressions), `glob`, `under`, `starts_with`, `ends_with`, `contains`, `cidr` (IPv4 and IPv6).
- New `yogc` commands: `validate`, `check-json`, `batch-json`, `explain`; exit code 4 for REQUIRE_APPROVAL.
- License: Apache-2.0, with a NOTICE file.
- Version 1 policies behave exactly as before.

**Studio**

- Studio decides with YOG 1.0's C engine.
- Downloads for Windows (installer and zip), macOS (Apple Silicon and Intel) and Linux, with version-numbered names and SHA-256 checksums. Every package is run on a real machine of its OS before each deploy.
- This documentation, with every YOG example checked by an automated test on both engines.
- A moon/sun button switches between the black-and-gold and white-and-gold themes; motion follows the operating system's reduce-motion setting.

## November 2026

- The seventeen Studio tools: Workbench, Templates, Why-Explainer, Policy Map, Gap Analyzer, Red-Team, Test Strength, Trace Replay, Runtime Guard, Export Pack, Audit Log, Version History, Scorecard and more.
- Studio switches from the Python prototype to the engine team's C compiler for its decisions.

## October 2026

- YOG Studio begins: upload an agent, detect its tools, translate English rules to YOG, review and approve, test, patch the agent, and the device simulator.
