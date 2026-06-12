# The Operating Loop

Day-to-day work moves through four stations:

1. **`inbox.md`** — anything lands here untriaged: loose thoughts, requests, things the `capture` skill couldn't route with confidence. Emptied by `weekly-plan` (or sooner).
2. **Tasks** — per-tenant `tenants/<tenant>/tasks.md` files plus `loop/tasks.md` for OS-maintenance work that belongs to no tenant. One line per task; the grammar is defined in `cortex/skills/tasks/SKILL.md`.
3. **`journal/daily/`** — one file per day: the morning brief writes it, evening wraps append to it. These are your private runtime files (gitignored).
4. **`automations/`** — one file per scheduled run, each describing: trigger (when), skill invoked, and where output lands. Your scheduler (cron, launchd, your agent tool's scheduled runs) reads these as the source of truth for what should fire.

The rhythm: capture → inbox/tasks → brief surfaces it → work happens → wrap records it → weekly-plan re-aims → monthly os-audit keeps the machine honest.
