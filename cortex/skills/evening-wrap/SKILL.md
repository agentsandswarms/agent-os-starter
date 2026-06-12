---
name: evening-wrap
description: End-of-day (or end-of-block) reflection appended to the journal — what moved, what stalled, flags for tomorrow. The second of the two auto-write skills; mini-wraps during the day are allowed.
---

## Trigger phrases / automation

- **Automated** at your end-of-day time on workdays (see `cortex/context/CADENCES.md`).
- **Manual:** "evening wrap", "wrap up the day", "wrap this block" (mini-wrap)

## Modes

- **Mini-wrap** — closes a work block mid-day. Appended under a timestamped subsection of today's entry. Run as many as you like; the full wrap folds them in.
- **Full wrap** — closes the day. Reads the whole entry (brief + any mini-wraps), reconciles tasks, and sets tomorrow's flags.

## Tenant scope

**Mini-wrap: active tenant only.** **Full wrap: cross-tenant** — the day summary spans tenants, but per-tenant details stay in scoped subsections, same discipline as the morning brief.

## Inputs

- `loop/journal/daily/YYYY-MM-DD.md` — today's brief and any earlier mini-wraps
- Session content since the last wrap (or since session start)
- `tenants/*/tasks.md` — to reconcile what actually moved
- `loop/inbox.md` — anything that landed today and wasn't routed
- `cortex/memory/WORKING_MEMORY.md` — to spot memory-worthy moments
- `cortex/context/THOUGHT_PARTNER.md` — open questions the day may have answered

## Process

### Mini-wrap

1. Confirm the active tenant.
2. Scan everything since the last wrap: what was produced, decided, blocked, or deferred.
3. Extract candidates: task changes, memory-worthy items, loose ends for the inbox.
4. **Propose** task and memory updates in chat — those follow propose-confirm like everything else.
5. **Append the wrap section to today's journal directly** — the journal append itself is auto-written. This is the second of the two auto-write exceptions documented in RULES.md.

### Full wrap

1. Re-read today's full journal entry, including mini-wraps.
2. Reconcile tasks: which lines moved, which `@urgent` items didn't, what's newly `@waiting`.
3. Compare the day against the morning brief's TL;DR — what the day was supposed to be vs. what it was.
4. Pull anything still untriaged into a "route tomorrow" list.
5. Set tomorrow's flags — the 1–3 things tomorrow's morning brief must surface.
6. Propose task/memory/inbox updates in chat; wait for "save it" / "go" / "confirm" before writing those.
7. Append the full wrap to the journal directly (auto-write), folding in any confirmed updates.
8. If you run the dashboard: refresh its snapshot per `dashboard/REFRESH.md` so tomorrow starts from current data.

## Output format

Appended to `loop/journal/daily/YYYY-MM-DD.md`:

    ## Wrap — HH:MM (<mini | full>)

    **Tenant:** <active tenant, or "cross-tenant" for full wrap>

    ### Moved
    - [what actually shipped, decided, or advanced — task lines verbatim where they changed]

    ### Stalled / blocked
    - [task line] — [one line on why]

    ### Memory-worthy (proposed, pending confirm)
    - YYYY-MM-DD — [type] [entry as it would land in WORKING_MEMORY.md]

    ### Flags for tomorrow
    - [1–3 items the next morning brief must carry]

## Verification before delivering

- [ ] Journal append is the only silent write — task, memory, and inbox edits were proposed and confirmed first.
- [ ] Task reconciliation checked against the actual files, not recalled from chat.
- [ ] Flags for tomorrow are 3 or fewer and specific enough to act on.
- [ ] Full wrap compared against the morning brief — drift named, not papered over.
- [ ] Timestamps resolved in your timezone (set in CADENCES.md).
