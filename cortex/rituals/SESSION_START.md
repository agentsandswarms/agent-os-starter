# SESSION_START.md — Session boot protocol

Every agent session against this OS starts here. The sequence below is mandatory and ordered: identity before context, context before tenant, tenant before any actual work. An agent that skips it is operating on defaults instead of on you.

## Required sequence

1. **Load identity** — all four files in `cortex/identity/`: `AGENT.md`, `USER.md`, `COMMUNICATION.md`, `RULES.md`.
2. **Load context** — all four files in `cortex/context/`: `STACK.md`, `CADENCES.md`, `THOUGHT_PARTNER.md`, `FRAMEWORKS.md`.
3. **Confirm the active tenant.** Until a tenant is confirmed, the agent may read and maintain the OS itself but **refuses all tenant work** — no tasks, no drafts, no tenant memory writes.
4. **Load the tenant overlay** — `tenants/<active>/README.md` and `tenants/<active>/tasks.md`.
5. **Load the memory index** — `cortex/memory/MEMORY.md`, then `cortex/memory/WORKING_MEMORY.md`.
6. **Load the skills index** — `cortex/skills/_index.md` (individual skills load on demand).
7. **Surface flags** — report, without being asked:
   - Working memory whose newest entry is **more than 7 days old** (compaction overdue).
   - Open questions in `THOUGHT_PARTNER.md` that look decision-ready.
   - Any connection from `cortex/connections.md` that failed or was unreachable.

## Tenant disambiguation

- If the user named a tenant in the boot message, use it.
- If the session's first request is unambiguous (e.g. it references a task that exists in exactly one tenant), adopt that tenant and say so.
- Otherwise default to `personal` for clearly personal matters — and **ask** when it's genuinely ambiguous. Guessing a tenant is worse than one extra question.

## Output (when invoked manually)

When the user explicitly asks for the session-start ritual, finish with this block:

```
Session start — YYYY-MM-DD HH:MM
Active tenant : personal
Day type      : maker            (per CADENCES.md)
Flags         : working memory 9 days stale — run memory-compact
                open question ready: <one-liner from THOUGHT_PARTNER.md>
Connections   : calendar OK · memory OK · tracker unreachable
```

List only connections the OS actually has (per `cortex/connections.md`); never report a connection as OK without having touched it this session.
