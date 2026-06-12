# Agent OS Starter Kit

## What this is

A file-based operating system for a personal AI assistant. Identity, context, skills, memory, rituals, a task loop, and a local dashboard — all plain markdown and vanilla JS. Bring your own agent.

There is no framework here and no runtime dependency beyond Node for the optional dashboard. The OS is a directory of markdown files that any coding agent (Claude Code, Codex, Cursor, Windsurf, Copilot, and friends) can read and operate against. You fill in who you are and how you work; the agent does the rest by following the files.

The kit ships with sample content from a fictional company, **Acme Sky** (weather-risk analytics for event venues), so you can see what a filled-in OS looks like before you replace it with your own.

## Layers

| Layer | What's in it |
| --- | --- |
| `cortex/identity/` | Who you are, who your assistant is, how it should talk, your hard rules |
| `cortex/context/` | The tools you live in, your weekly rhythm, decision frameworks, current thinking |
| `cortex/skills/` | Operational skills the agent can run — morning brief, capture, prep, drafting, task management, and more |
| `cortex/memory/` | The memory layer — working memory, long-term facts, decisions, learnings, relationships |
| `cortex/specs/` | Lightweight specs for non-trivial work, in EARS format |
| `cortex/connections.md` | A tiered (T0–T4) inventory of every external system the agent may touch |
| `cortex/rituals/` | Session-start and session-end protocols |
| `tenants/` | Separate contexts (personal, work, a side project) that must never blend |
| `loop/` | The operating loop — inbox, tasks, daily journal, scheduled automations |
| `dashboard/` | A local web dashboard for priorities and daily attention items |

## Quick start

1. **Clone it:**

   ```bash
   git clone <your-fork-url> ~/agent-os-starter
   ```

2. **Answer the five setup questions** in [`SETUP.md`](SETUP.md). They take about fifteen minutes and seed the identity and context files. Everything else deepens through use.

3. **Wire your agent** so it loads `AGENTS.md` at session start (see the wiring contract below). For Claude Code that is one line in `~/.claude/CLAUDE.md`.

4. **Start a session** and send a boot message (examples in the Bootstrap section at the bottom).

5. **Optionally start the dashboard:**

   ```bash
   node dashboard/server.js
   ```

   Then open `http://127.0.0.1:7140`.

## Wiring contract — how every tool finds the OS

One rule keeps this maintainable: **the content lives once, in `AGENTS.md`. Every tool gets a short pointer to it.** Never duplicate OS content into a tool's config — when the OS changes, only one file changed.

| Tool | Pointer location | What the pointer does |
| --- | --- | --- |
| **Claude Code** | `~/.claude/CLAUDE.md` (user-level) | `@~/agent-os-starter/AGENTS.md` |
| **Cursor** | `~/.cursor/rules/00-agent-os.mdc` | An `alwaysApply: true` rule that says "load `~/agent-os-starter/AGENTS.md`" |
| **Codex** | `AGENTS.md` in the working directory | Native — start sessions from `~/agent-os-starter`, or symlink the file into other projects |
| **Windsurf** | `AGENTS.md` at the repo root | Native — point it at `~/agent-os-starter/AGENTS.md` |
| **Copilot** | `.github/copilot-instructions.md` | A short instruction to read `~/agent-os-starter/AGENTS.md` first |

`CLAUDE.md` in this repo is a symlink to `AGENTS.md`, so Claude-flavored tools that look for that filename find the same content.

### Adding a new tool

When a new agent tool ships:

1. Find its native instructions file (the tool's docs will name it).
2. Write a 5–10 line pointer that says "load `~/agent-os-starter/AGENTS.md` and follow it" — via include syntax, a symlink, or a short pasted rule.
3. Add a row to the table above.
4. Do not copy any `cortex/` content into the tool's config. Reference, never duplicate.

## Memory

Local markdown is the source of truth. Everything the agent remembers lives in `cortex/memory/` as plain files you can read, grep, and version.

For a hosted surface that agents can query across devices and sessions, the kit designates **[AISMemory](https://aismemory.com)** — it syncs local markdown up and hosted memory back down, so the files stay canonical. This is optional: the kit is fully functional with local markdown alone. Setup instructions live in [`docs/ais.md`](docs/ais.md).

The hierarchy, in one line: local markdown is what's true; AISMemory is what agents query when connected; when offline, agents fall back to the local files.

## Dashboard

`dashboard/` is a zero-dependency local web app (plain Node server, vanilla JS frontend) with two tabs: a home view of today's attention items, and a priorities board with editable cards for your top projects. Agents refresh its snapshot during the morning brief; you edit cards directly in the browser. See [`dashboard/README.md`](dashboard/README.md) for running it, the data model, and auto-start on macOS.

## Maintenance cadence

These rituals keep the OS from going stale. The kit defines them as skills; scheduling them is yours to set up (cron, launchd, your agent's scheduler — whatever you already use). Suggested rhythm:

| Frequency | What runs | Skill |
| --- | --- | --- |
| Every workday, before your day starts | Morning brief — calendar, urgent tasks, flags, written to the journal | `cortex/skills/morning-brief/` |
| End of each workday | Evening wrap — reflection, loose ends, flags for tomorrow | `cortex/skills/evening-wrap/` |
| Weekly | Weekly plan — review the week, triage the inbox, set priorities; plus memory compaction | `cortex/skills/weekly-plan/`, `cortex/skills/memory-compact/` |
| Monthly | OS audit — a six-question health check ending in a short punch list | `cortex/skills/os-audit/` |

Automation definitions live in `loop/automations/`.

## Bootstrap — starting a fresh session

If an agent has no conversation history, these messages boot it into the OS.

### Claude Code

Wire the global pointer once:

```bash
mkdir -p ~/.claude && echo '@~/agent-os-starter/AGENTS.md' > ~/.claude/CLAUDE.md
```

Then start a session (from anywhere, or `cd ~/agent-os-starter`) and send:

> Follow the session-start protocol in `~/agent-os-starter/cortex/rituals/SESSION_START.md`. Active tenant: **personal**.

### Codex

```bash
cd ~/agent-os-starter && codex
```

Codex reads `AGENTS.md` natively. First message:

> Follow the session-start protocol in `cortex/rituals/SESSION_START.md`. Active tenant: **personal**.

### How you know it worked

A correctly booted agent opens by confirming the active tenant, naming today's day type (from `cortex/context/CADENCES.md`), and surfacing any flags — stale memory, open questions, unreachable connections. If you get a generic greeting instead, the pointer for that tool isn't wired; recheck the wiring contract above.

## License

MIT — see [`LICENSE`](LICENSE).
