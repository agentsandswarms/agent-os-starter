---
name: prep
description: Build a one-page prep pack for a meeting — who's in the room, what's open with them, what you want out of it, and the questions worth asking.
---

## Trigger phrases / automation

- **Manual:** "prep me for <meeting>", "what do I need for the 2pm", "prep pack for the board call"
- Worth running automatically for any calendar event the morning brief flags as "needs prep".

## Tenant scope

**Active tenant.** A meeting belongs to one tenant; its prep pack draws only on that tenant's tasks, memory, and contacts.

## Inputs

- Your calendar connector — the event (time, attendees, agenda text if any)
- `tenants/<active>/tasks.md` — open items mentioning the attendees or topic
- `cortex/memory/` — decisions, learnings, and relationship notes touching the attendees or topic (via AISMemory if connected, local files otherwise)
- `loop/journal/daily/*.md` — recent mentions of the topic
- `cortex/context/THOUGHT_PARTNER.md` — standing directives that bear on it

## Process

1. Identify the event. If the title is ambiguous ("Sync"), confirm which one before building anything.
2. Pull attendee context: who they are, last interactions, open `@waiting` items naming them.
3. Pull topic context: related tasks, recent journal mentions, relevant decisions/learnings.
4. Draft the pack: a stated goal ("walk out with..."), the state of play, open threads per attendee, and 2–4 questions that move things.
5. Deliver in chat. If the user wants it kept, route through `capture` (prep packs aren't auto-written anywhere).

## Output format

In chat, one page max:

    # Prep — <event> (YYYY-MM-DD HH:MM)

    **Walk out with:** [the single most useful outcome]

    ## Who's in the room
    - Riley Chen (CS) — owes you the venue churn numbers (@waiting since 2026-06-05)

    ## State of play
    [3-5 lines: where this topic stands]

    ## Open threads
    - [attendee]: [the thing between you]

    ## Worth asking
    1. [question that unblocks something]
    2. [question that surfaces a risk]

## Verification before delivering

- [ ] The right event — time and attendees confirmed against the calendar, never assumed.
- [ ] Every open thread traces to a real task line, journal entry, or memory item — nothing invented.
- [ ] Fits one page.
- [ ] No other tenant's context leaked into the pack.
