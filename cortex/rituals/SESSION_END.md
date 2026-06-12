# SESSION_END.md — Session close protocol

Run this before a session ends — when the user says they're done, or when a long working session reaches a natural stop. Its job is to make sure nothing said in the session evaporates with the context window: loose ends become inbox items, the day's record reaches the journal, and durable facts get flagged for memory.

## Required sequence

1. **Capture loose ends → `loop/inbox.md`.** Anything mentioned but not finished — a half-formed idea, a "we should look at," a task that surfaced mid-conversation — gets one line in the inbox, untriaged. Don't assign priority or tenant here; that's the `capture`/triage flow's job.
2. **Append session notes → the journal.** Add a short "Session notes" entry to today's `loop/journal/daily/YYYY-MM-DD.md` (create the file if no brief ran today): what was worked on, what was decided, what was deferred. Three to six lines; this is a record, not a report.
3. **Flag memory-worthy items → `cortex/memory/WORKING_MEMORY.md`.** Decisions made, facts learned, questions opened. Propose each as a one-line entry in the working-memory format and write on confirmation — memory writes are not auto-approved.
4. **Note anything for tomorrow's brief.** If something must surface tomorrow morning (a deadline crossing, a reply expected, a flag carried over), add it under a `## Flags for tomorrow` heading in today's journal entry — the morning brief reads yesterday's flags from exactly there.

## When this fires

- The user says "wrap up", "that's it for today", or similar.
- The `evening-wrap` skill runs (it includes this sequence as its first phase).
- Before any deliberate context handoff to a future session.

Skipping session end on a trivial session is fine; skipping it after a session with decisions in it is how the OS forgets things.
