# Automations

One file per scheduled run. Each describes: **trigger** (when it fires), **skill** (what runs), **output** (where results land). Your scheduler — cron, launchd, or your agent tool's scheduled runs — is configured to match these files; the files are the source of truth, the scheduler is the implementation.

Example — `morning-brief.md`:

```markdown
# Automation: morning brief

- **Trigger:** workdays at 6:00 AM (your timezone)
- **Skill:** cortex/skills/morning-brief/
- **Output:** loop/journal/daily/YYYY-MM-DD.md (silent write; no notification)
- **Notes:** runs before the workday so the brief is waiting; if the dashboard is running, the snapshot refresh happens as the skill's last step.
```

Start with the morning brief; add evening-wrap, weekly-plan, and os-audit as the habit sticks.
