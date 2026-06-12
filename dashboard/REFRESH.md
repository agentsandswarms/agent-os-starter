# Dashboard Snapshot Refresh — Agent Runbook

Audience: your assistant (any agent with your MCP connectors). Produces `data/snapshot.json` and POSTs it to the running server. Read-only against your real systems — a refresh never writes to your tracker, chat, or email.

## Triggers

- You ask ("refresh the dashboard").
- The end of the morning-brief run (see `cortex/skills/morning-brief/SKILL.md`, last step), so the board is fresh before your day starts.

## Steps

1. **Collect tracked keys.** `GET http://127.0.0.1:7140/api/state` → gather every `jira[].key` across `priorities.priorities` (including archived cards) and any tracker keys in `misc[].links`.
2. **Pull live tracker state** via your issue tracker's MCP: fetch status, assignee, summary, and last-updated for each key. Build `jira.issues` as `{ "<KEY>": { "status": "...", "assignee": "<name or null>", "summary": "...", "updated": "<ISO>" } }` and set `jira.generatedAt` to now (ISO 8601 UTC). (The field is named `jira` for historical reasons; any tracker works.)
3. **Chat inbound** (read-only): search mentions of you and unread DMs since the previous `inbound.slack.generatedAt` (fall back: last 24h). Set `count` (items needing your attention), `detail` (one-line summary), `items` (up to 5 of `{ "title", "channel", "url" }`), and `generatedAt`.
4. **Email inbound** (read-only): threads needing attention since the previous `generatedAt` (e.g. unread, last day, minus noise). Same shape as chat.
5. **Calendar**: populate `calendarDays` (next three days: `{ label, date, events: [{ time, title, prep }] }`) and `inbound.calendar` counts — or leave the not-wired placeholders untouched if no calendar source is connected.
6. **Attention items** (`attentionItems`): curated, not mechanical — carry the existing list forward, drop items that are clearly resolved, add new ones learned during the refresh. Shape: `{ type, priority, title, source, due, summary, nextAction }`.
7. **Assemble the snapshot** — top-level `generatedAt` = now. Required shape: `jira.issues` (object) and `inbound` (object); the server rejects anything else.
8. **Deliver it.** Send the assembled JSON to the running server:

       curl -s -X POST http://127.0.0.1:7140/api/snapshot \
         -H 'Content-Type: application/json' \
         --data @/tmp/snapshot.json

   A successful write returns `{"ok":true}`. Connection refused means the server isn't up — in that case it's safe to write `dashboard/data/snapshot.json` yourself, since the server is the only other process that ever touches that file.
9. **Read the notes** while you're here: `priorities.priorities[].notes` — fold anything actionable into the morning brief.

## When a connector is down

Skip that feed entirely: start from the current snapshot and carry the feed's old values — including its old `generatedAt` — into the new one unchanged. The dashboard will show a red stale badge, which is the truth. What you must never do is invent a count to make the badge green.
