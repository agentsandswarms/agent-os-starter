# STACK.md — Tools and systems

This file maps your working environment: the tools you actually live in, the external systems the assistant can reach, and where memory lives. It's how the agent knows the difference between "check the tracker" meaning a real connected system versus a thing it should ask you to look up. Update it when you adopt or drop a tool — connection drift is one of the things the monthly OS audit checks.

## Tools I live in

> The handful of applications where your day actually happens — editor, terminal, browser, chat, notes. The assistant uses this to phrase instructions in your tools' terms instead of generic ones.

**Example (Acme Sky):**
VS Code + a terminal, the browser (Acme Sky web app, tracker), a team chat app, and plain markdown notes in this repo. If it can't be done in those, I probably don't do it daily.

## Connected systems

> Every external system the assistant can touch, one row each, with its access tier. Tiers run T0 (read-only public) to T4 (can act as you externally) — definitions and the promotion rule live in `cortex/connections.md`, which is the authoritative inventory; keep this table consistent with it.

| System | What it's for | Tier |
|---|---|---|
| _(fill in)_ | | |

**Example (Acme Sky):**

| System | What it's for | Tier |
|---|---|---|
| Calendar | Ana's schedule, read for briefs and prep | T1 |
| Issue tracker | SKY-### tickets, read + comment drafts | T2 |
| Email | Read inbound; drafts only, never sends | T2 |

## Memory hierarchy

> Where the assistant's memory of you lives, in order of authority. The kit's default: **local markdown in `cortex/memory/` is the source of truth**; **AISMemory (aismemory.com), if connected, is the hosted surface agents query day-to-day**, synced from local; **when neither is reachable, fall back to whatever is in the current session's context**. Adjust if your setup differs.

**Example (Acme Sky):**
Local markdown is canonical — AISMemory syncs from it, never the reverse. If AIS is down, Skye reads the local files directly and says so in the session-start flags.
