# Tenant: <name>

Copy this folder to add an isolated context (a job, a side project, a volunteer role — anything whose information must not bleed into other contexts).

Fill in:

## What this tenant is

> One paragraph: the context, your role in it, what the assistant does here.

## Systems

> The tools and accounts that belong to this tenant (tracker, chat, email, docs). Add each to `cortex/connections.md` with a tier.

## Boundaries

> What may never leave this tenant. Names, numbers, documents, even analogies. The assistant treats this list as a hard rule (see `AGENTS.md` Security).

## Files

- `tasks.md` — this tenant's task list (grammar per `cortex/skills/tasks/SKILL.md`).
- Add `memory/`, `drafts/`, or whatever the context needs — tenant folders are free-form beyond README + tasks.
