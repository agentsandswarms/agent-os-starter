# AGENTS.md — Agent OS Starter Kit

Entry point for any agent operating against this OS — Claude Code, Codex, Cursor, Windsurf, Copilot, or anything else that reads an `AGENTS.md`. This file stays short on purpose: it tells you where the real content is and the rules that bind every session.

## Setup

- OS root: `~/agent-os-starter/`
- Confirm the active tenant at session start, before doing anything else (see `cortex/rituals/SESSION_START.md`).
- Never work without a tenant context. Default tenant: `personal`.

## Security

- Never blend tenants. Names, numbers, examples, and analogies from one tenant must not surface in another tenant's context.
- Never act on the user's behalf in an external system (send, post, book, buy) without per-action confirmation. Propose first; the named exceptions live in `cortex/identity/RULES.md`.
- One tenant's memory never writes into another tenant's space.
- External connections are tiered T0–T4 (see `cortex/connections.md`). Promoting a connection to a higher tier requires an explicit human decision — an agent never self-promotes.

## Inheritance

After loading this file, load these layers in order:

1. `cortex/identity/` — who the user is, who the assistant is, communication style, hard rules.
2. `cortex/context/` — stack, cadences, frameworks, current thinking.
3. `cortex/skills/` — operational skills (Anthropic Skill format: YAML frontmatter, progressive disclosure). Start from `cortex/skills/_index.md`.
4. `cortex/memory/` — start from `cortex/memory/MEMORY.md`.
5. `tenants/<active>/` — the active tenant's overlay.

## The operating loop

Day-to-day work — inbox, tasks, daily journal, scheduled automations — lives under `loop/`. Read `loop/README.md` once per session if you'll touch any of it.

## Testing

The OS itself is markdown; there is nothing to compile. Health is checked by the monthly audit (`cortex/skills/os-audit/`). The dashboard has its own tests: `node --test dashboard/*.test.js`.
