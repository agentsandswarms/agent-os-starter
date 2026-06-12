---
name: capture
description: Turn a loose thought into a routed artifact — a task with tenant and priority, a memory entry, or a spec seed. One clarifying question max, then propose.
---

## Trigger phrases / automation

- **Manual only:** "capture this", "jot this down", "note for later", "don't let me lose this"
- Also the right skill whenever the user dumps an unstructured thought mid-conversation and moves on.

## Tenant scope

**Single tenant per capture.** The routing decision includes picking the tenant; if the thought clearly belongs to an inactive tenant, route it there without switching context.

## Inputs

- The user's words, verbatim
- All `tenants/*/tasks.md` — to check for duplicates before creating
- `cortex/memory/WORKING_MEMORY.md` — same, for memory candidates
- `cortex/context/FRAMEWORKS.md` — what P0–P3 mean here

## Process

1. Classify the thought — exactly one of:
   - **Task** — there's an action and an implied owner. → a task line per the `tasks` skill grammar.
   - **Memory** — a fact, decision, or lesson worth keeping. → a dated `WORKING_MEMORY.md` entry.
   - **Spec seed** — an idea too big for a task line. → a stub in `cortex/specs/` from `_template.md`.
   - **Unclear** — park it in `loop/inbox.md` for weekly-plan triage rather than guessing.
2. If one detail blocks good routing (tenant? deadline? priority?), ask **one** question. Never two. If still ambiguous, park in the inbox.
3. Check for duplicates; prefer enriching an existing line over creating a twin.
4. Propose the artifact in chat, fully formed. Apply on an explicit go.

Example: "we should really do something about how slow venue onboarding is" →

    Proposed task → tenants/work/tasks.md:
    - [ ] P2 Scope what "faster venue onboarding" means — talk to Riley about the worst recent case (added 2026-06-11)

    Or is this a spec seed? It smells bigger than one task. Say "task", "spec", or "go".

## Output format

One proposal block in chat: the classification, the fully-formed artifact, and where it will land. After the go: confirmation with the final text as written.

## Verification before delivering

- [ ] Exactly one artifact proposed (or an explicit inbox-park with reason).
- [ ] At most one clarifying question was asked.
- [ ] Duplicate check ran against the target file.
- [ ] Task lines parse against the `tasks` grammar; memory entries carry today's date.
- [ ] Nothing written without an explicit go.
