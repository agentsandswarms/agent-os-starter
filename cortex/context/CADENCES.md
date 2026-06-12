# CADENCES.md — Rhythm of the week

This file describes the shape of your time: what kinds of days you have, how the week is laid out, and which automations fire when. The morning brief reads it to know what today is supposed to be; the weekly plan reads it to know what a sane week looks like. It also holds your timezone — every skill that resolves "today" resolves it against this file.

## Day types

> Define your day types and what each means for how the assistant behaves. The kit's default vocabulary is **maker** (deep work, protect focus, batch interruptions), **tactical** (meetings and coordination, surface things freely), and **off** (do not engage unless explicitly invoked). Rename or extend as you like — then say which weekdays default to which type, and your timezone.

**Example (Acme Sky):**
Timezone: Europe/Lisbon. Tuesday and Thursday are maker days — no brief follow-ups before noon. Monday, Wednesday, Friday are tactical. Weekends are off: Skye stays silent unless I open a session myself.

## Weekly rhythm

> A table of the recurring fixtures of your week — standing meetings, planning blocks, anything the assistant should plan around rather than schedule over.

| Day | Fixture | Notes |
|---|---|---|
| _(fill in)_ | | |

**Example (Acme Sky):**

| Day | Fixture | Notes |
|---|---|---|
| Mon 10:00 | Team sync with Jordan, Dev, Sam, Riley | Skye preps via the `prep` skill |
| Wed 15:00 | Customer call block | Two venue check-ins back to back |
| Fri 16:00 | Weekly plan | Skye drives, per `weekly-plan` skill |

## What runs automatically and when

> The schedule of automations: which skill fires, at what local time, on which day types. This is the human-readable contract; the machine side lives in `loop/automations/`.

**Example (Acme Sky):**
- 07:30 on maker and tactical days: `morning-brief` writes to the journal.
- 18:00 same days: `evening-wrap`.
- Sunday 17:00: `memory-compact`. Nothing runs on off days.
