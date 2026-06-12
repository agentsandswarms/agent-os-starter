# Agent Dashboard

A local, editable dashboard for you and your assistant: a **Home** tab (attention queue, calendar strip, inbound counts) and a **Priorities** tab (drag-ordered priority cards plus a small-tasks panel). Vanilla HTML/JS/CSS served by a zero-dependency Node server — no build step, no npm install.

## Run it

```bash
node dashboard/server.js
# → http://127.0.0.1:7140
```

Requires Node 18+. Opening `index.html` via `file://` doesn't work — the page will tell you to start the server.

## What you can do in the browser

- Change a card's **status** (dropdown) and **next action** (click to edit).
- Keep **notes** on any card — your assistant reads them during refresh and folds them into your morning brief.
- **Add** priorities and small tasks; **archive/restore** cards; **check off** tasks (done history collapses below).
- **Drag** cards to reorder; the order persists server-side.

Everything saves through the server's API with optimistic updates and a toast if a save fails.

## How data works

Two JSON files in `data/`, one writer each:

- `priorities.json` — your cards, notes, tasks, and ordering. Written only by the server when you edit in the browser. Survives every refresh.
- `snapshot.json` — live decorations: issue-tracker statuses, chat/email inbound counts, attention items. Written only by your assistant via `POST /api/snapshot`, replaced wholesale each refresh.

A refresh can never overwrite something you typed; your edits can never corrupt a refresh. While the server runs, it is the only process writing either file.

## Agent refresh

`REFRESH.md` is the runbook your assistant follows to populate the snapshot from your real systems (issue tracker, chat, email — whatever you connect via MCP). Freshness badges in the UI turn red after 24 hours; feeds that aren't connected say so honestly instead of showing stale numbers.

The kit ships with fictional sample data (the Acme Sky team) so the dashboard renders meaningfully on first run. Replace it by editing through the UI and running your first refresh.

## Tests

```bash
node --test dashboard/*.test.js
```

Four suites, 60 tests: ordering logic, validated state mutations, the server API, and the view-model merge.

## Auto-start on macOS (optional)

`launchd/com.agent-dashboard.plist` is a template — fill in the two placeholder paths and install per the comment inside it. **Heads up:** if this repo lives under `~/Documents`, macOS blocks launchd background items from reading it until you grant the node binary Full Disk Access (System Settings → Privacy & Security). The plist comment has the details; until then, start the server manually.
