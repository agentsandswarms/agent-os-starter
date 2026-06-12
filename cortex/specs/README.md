# cortex/specs/ — Specifications

Specs are written agreements about behavior — between you and the assistant, or between you and future-you. One file per spec, in this directory, in EARS format (see `_template.md`).

## When to write a spec

Write a spec when **both** are true:

1. **The work is non-trivial** — multiple sessions, multiple moving parts, or hard to undo.
2. **Ambiguity matters** — two reasonable people (or one person and one agent) could build different things from the same one-line request, and the difference would hurt.

Skip the spec when either fails. A task with an obvious shape needs a task line, not a document; an experiment you'll throw away tomorrow needs neither.

Typical spec subjects in this OS: a new skill's contract, an automation's exact trigger-and-output behavior, a change to tenant boundaries, anything where "the agent did what I said, not what I meant" would be expensive.

## Format: EARS

Specs here use EARS (Easy Approach to Requirements Syntax): every requirement is one sentence in one of a few fixed shapes — ubiquitous ("The system shall..."), event-driven ("When X, the system shall..."), state-driven ("While X, the system shall..."), and unwanted-behavior ("If X, then the system shall..."). The fixed shapes force each requirement to name its trigger and its observable result, which is exactly the precision agents need.

Copy `_template.md` to `<topic>.md` to start one. A good spec here fits on one screen; if it doesn't, it's probably two specs.
