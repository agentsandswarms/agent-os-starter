---
name: tasks
description: Query and edit the task files — slice by priority, tag, or tenant; add, modify, and complete tasks. Defines the one-line task format every other skill reads.
---

## Trigger phrases / automation

- **Manual only:** "what's on my plate", "show urgent tasks", "add a task", "mark SKY-141 done", "what am I waiting on"
- Also invoked internally by `morning-brief` and `weekly-plan` for their task queries.

## Tenant scope

**Active tenant by default.** Cross-tenant queries are allowed when the user asks for them explicitly ("across everything", "all tenants") — results are then grouped per tenant, never blended into one list.

## Inputs

- `tenants/*/tasks.md` — the canonical per-tenant task files
- `loop/tasks.md` — OS-maintenance tasks that belong to no tenant
- `cortex/context/FRAMEWORKS.md` — what P0–P3 mean for this user

## The task-line format

This skill owns the format. One task, one line, no nesting:

    - [ ] P1 @urgent Send Riley the venue churn numbers before the board call (added 2026-06-08)

Grammar: `- [ ] <priority> [tags] <text> (added YYYY-MM-DD)`

- **Priority** — `P0` to `P3`, defined in FRAMEWORKS.md. Every task has exactly one.
- **Tags** (zero or more, before the text):
  - `@urgent` — needs movement now; morning-brief escalates anything `@urgent` for 5+ days.
  - `@next` — the next thing to pick up in this tenant; keep it to 1–3 per file.
  - `@waiting` — blocked on someone else; name them in the text.
- **Text** — imperative, specific, self-contained. Ticket keys (e.g. `SKY-141`) go in the text.
- **Dates** — `(added YYYY-MM-DD)` always. If `@urgent` is applied later than creation, append `(urgent since YYYY-MM-DD)` so stale escalation has a real clock.
- **Done** — flip the checkbox and stamp it: `- [x] P1 Send Riley the churn numbers (added 2026-06-08) (done 2026-06-10)`. Done lines stay in the file until weekly-plan archives them.

## Process

### Read / query

1. Confirm scope: active tenant, or explicit cross-tenant.
2. Read the relevant task file(s).
3. Apply the slice — common queries:
   - **Burning:** `(P0|P1) ∩ @urgent`
   - **This week:** all `P0|P1` in a tenant
   - **Waiting:** all `@waiting`, grouped by who's named
   - **Stale:** `@urgent` whose clock (urgent-since, else added) is 5+ days old
4. Render results in chat, task lines verbatim, grouped per tenant.

### Write (add / modify / mark done)

1. Confirm the target tenant — never guess between two plausible files.
2. Normalize the new or changed line to the format above (priority, tags, added-date).
3. Propose the change in chat as a before/after diff.
4. Wait for an explicit go: "save it", "go", or "confirm".
5. Apply the edit. Report the final line as written.

## Output format

Query results, in chat:

    ## Tasks — <tenant> (<slice>)
    - [ ] P0 @urgent Fix the hail-alert false positives Dev flagged in SKY-152 (added 2026-06-05) (urgent since 2026-06-09)
    - [ ] P1 @next Draft the self-serve reporting one-pager for Jordan (added 2026-06-07)

    N open · N urgent · N waiting

Write proposal, in chat:

    Proposed change to tenants/<tenant>/tasks.md:
    - - [ ] P2 Review Sam's onboarding mockups (added 2026-06-03)
    + - [ ] P1 @urgent Review Sam's onboarding mockups before Thursday's demo (added 2026-06-03) (urgent since 2026-06-10)

    Say "go" to apply.

## Verification before delivering

- [ ] Every rendered or written line parses against the grammar above.
- [ ] Scope honored — no tenant's tasks shown under another's heading.
- [ ] Dates real, resolved in your timezone (set in CADENCES.md) — never invented.
- [ ] No write happened without an explicit go (this skill is not an auto-write exception).
- [ ] Done lines stamped, not deleted.
