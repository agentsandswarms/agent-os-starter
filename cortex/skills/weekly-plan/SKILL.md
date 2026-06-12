---
name: weekly-plan
description: Weekly planning session the assistant drives — review last week, triage the inbox, set this week's priorities, sanity-check the calendar. Propose-confirm; nothing saves without a go.
---

## Trigger phrases / automation

- **Automated** at your chosen weekly slot (see `cortex/context/CADENCES.md` — Sunday evening is a common choice).
- **Manual:** "weekly plan", "plan my week", "let's plan the week"

## Tenant scope

**Cross-tenant for the review; per-tenant for the commitments.** Last week's journal and the inbox span everything; the priority-setting pass walks each tenant's task file separately.

## Inputs

- `loop/journal/daily/*.md` from the past 7 days — what actually happened
- `loop/inbox.md` — everything untriaged
- All `tenants/*/tasks.md` — current open tasks (format per the `tasks` skill)
- `cortex/context/CADENCES.md` — next week's day types
- `cortex/context/THOUGHT_PARTNER.md` — standing directives, current bets
- Your calendar connector — next week's events

## Process

1. **Review:** read the week's journal entries. Summarize: what shipped, what stalled, which flags repeated. Three bullets max per tenant.
2. **Triage:** walk `loop/inbox.md` item by item — each becomes a task (which tenant? what priority?), a memory candidate, or gets dropped. Propose the routing; one question max per item.
3. **Prune:** flag done-but-unarchived task lines and `@waiting` items older than two weeks (ask: chase, drop, or keep waiting?).
4. **Set the week:** propose this week's `P0|P1` per tenant — at most 3 per tenant — and which single task gets `@next` in each. Everything else is explicitly *not this week*.
5. **Calendar sanity:** compare next week's events against CADENCES.md day types. Flag conflicts (a maker day buried in meetings) and unprepped commitments (a meeting with no `prep` artifact).
6. **Confirm:** present the full plan in chat. On an explicit go, apply the task-file edits and write the plan to the journal. No go, no writes.

## Output format

In chat (and to `loop/journal/daily/YYYY-MM-DD.md` after the go):

    # Weekly Plan — week of YYYY-MM-DD

    ## Last week
    - [tenant]: shipped X; stalled Y; flag Z repeated 3 days running

    ## This week's bets (per tenant)
    - [ ] P0 @urgent <task line> (added YYYY-MM-DD)
    - [ ] P1 @next <task line> (added YYYY-MM-DD)

    ## Inbox routing
    - "<inbox item>" → <tenant> P2 / memory / dropped (why)

    ## Calendar flags
    - Thu is a maker day with 4 meetings — move two, or call it tactical?

    ## Not this week
    - [explicitly deferred items, one line each]

## Verification before delivering

- [ ] Every journal entry from the past 7 days was read (or its absence noted).
- [ ] Inbox is empty or every remaining item has an explicit "leave it" decision.
- [ ] No more than 3 `P0|P1` per tenant; exactly 0 or 1 `@next` per tenant file.
- [ ] All proposed task lines parse against the `tasks` skill grammar.
- [ ] Nothing written without an explicit go — this skill is not an auto-write exception.
