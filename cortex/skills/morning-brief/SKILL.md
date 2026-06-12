---
name: morning-brief
description: Daily morning brief — memory, calendar, urgent tasks, yesterday's flags, stale items. Writes silently to the journal before your day starts.
---

## Trigger phrases / automation

- **Automated** at your chosen time on workdays (see `cortex/context/CADENCES.md`).
- **Manual:** "morning brief", "today's brief", "brief me on today"

## Tenant scope

**Cross-tenant.** Burning items aggregate across all tenants. Per-tenant sections stay scoped. The active tenant is named in the brief header.

## Inputs

- `cortex/memory/WORKING_MEMORY.md` — current top-of-mind
- `cortex/context/THOUGHT_PARTNER.md` — standing directives, open questions
- `cortex/context/CADENCES.md` — today's day-type
- `loop/journal/daily/<yesterday>.md` — yesterday's flags, if it exists
- All `tenants/*/tasks.md` — for burning + this-week queries
- `loop/inbox.md` — untriaged new work
- Your calendar connector — today's events
- AISMemory context if connected (local files otherwise)

## Process

1. Resolve today's date in your timezone.
2. Determine day type from CADENCES.md (maker / tactical / off).
3. Pull today's calendar (events, blocks, conflicts) — or note the connector is absent.
4. Run task queries:
   - `(P0|P1) ∩ @urgent` across all tenants.
   - `@next` for the active tenant.
   - Tasks `@urgent` for 5+ days (stale escalation).
5. Pull yesterday's flags from the journal.
6. Pull standing directives + open questions from THOUGHT_PARTNER.md.
7. Pull untriaged inbox items.
8. Draft the brief.
9. **Write to `loop/journal/daily/YYYY-MM-DD.md` directly** — one of two auto-write skills in this OS (the other is evening-wrap). This is an explicit, documented exception to the propose-confirm default in RULES.md, because the journal is your own scratch space.
10. If you run the dashboard: refresh its snapshot per `dashboard/REFRESH.md` and fold any card notes into the brief.

## Output format

`loop/journal/daily/YYYY-MM-DD.md`:

    # Daily Brief — YYYY-MM-DD (<DayName>)

    **Day type:** <maker | tactical | off>
    **Active tenant:** <if known, else "confirm at session start">

    ## TL;DR
    [3-5 lines: the shape of the day]

    ## Calendar
    - [time] [event]

    ## Burning ((P0|P1) ∩ @urgent across all tenants)
    - [task line, verbatim]

    ## This week — active tenant
    - [task line]

    ## Stale escalation (@urgent for 5+ days)
    - [task line] (urgent since YYYY-MM-DD)

    ## Standing directives / Open questions
    [from THOUGHT_PARTNER.md]

    ## Inbox (untriaged)
    [items needing routing]

    ## Yesterday's flags
    [carried over if any]

## Verification before delivering

- [ ] Date resolved in your timezone; day type matches CADENCES.md.
- [ ] All tenant task files read; no cross-tenant blending in scoped sections.
- [ ] Calendar pulled or its absence noted — never fabricated.
- [ ] Brief fits one page.
- [ ] Written to the journal silently — no chat output.
