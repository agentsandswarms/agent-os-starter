# Skills Index

Load this at session start (per `cortex/rituals/SESSION_START.md`); open a skill's `SKILL.md` only when it triggers.

| Skill | Trigger | Scope | Writes without asking? |
| --- | --- | --- | --- |
| `morning-brief` | Automated (workday mornings) or "morning brief" | Cross-tenant | **Yes** — journal only |
| `evening-wrap` | Automated (end of blocks) or "wrap up" | Cross-tenant | **Yes** — journal only |
| `weekly-plan` | Automated (weekly slot) or "plan my week" | Cross-tenant review, per-tenant commits | No |
| `capture` | "capture this", loose thoughts mid-conversation | Single tenant per capture | No |
| `prep` | "prep me for <meeting>" | Active tenant | No |
| `draft` | "draft a reply to...", ghost-writing asks | Active tenant | No — and never sends |
| `tasks` | "what's on my plate", "add a task" | Active tenant (explicit cross-tenant allowed) | No |
| `memory-compact` | Automated (weekly) or "compact memory" | Cross-tenant read, scoped writes | No |
| `os-audit` | Automated (monthly) or "os audit" | OS-level only | No |

The two journal writers (`morning-brief`, `evening-wrap`) are the **only** auto-write exceptions in this OS, documented as such in `cortex/identity/RULES.md`. Everything else proposes and waits for a go.
