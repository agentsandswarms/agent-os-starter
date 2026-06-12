---
name: os-audit
description: Monthly six-question health check on the OS itself — staleness, contradictions, dead weight, jargon, connection drift, memory bloat. Ends in a punch list under 30 minutes long.
---

## Trigger phrases / automation

- **Automated** monthly (see `cortex/context/CADENCES.md` — first workday of the month is a common choice).
- **Manual:** "os audit", "audit the OS", "health check the system"

## Tenant scope

**OS-level.** The audit reads everything (including tenant overlays) but only ever proposes changes to OS files — tenant content gets flagged, never edited, by this skill.

## Inputs

- The whole tree: `cortex/`, `loop/`, `tenants/*/README.md`, `AGENTS.md`, `SETUP.md`
- File modification dates (`git log` / `ls -l`) — for staleness
- `cortex/connections.md` — the inventory to verify
- `loop/journal/daily/` density — for the unused-skills question

## The six questions

1. **Stale?** Which identity/context files haven't changed in 90+ days and read as outdated? (Old bets in THOUGHT_PARTNER.md are the usual offenders.)
2. **Contradictory?** Do any two files disagree — RULES.md vs a skill's auto-write claims, CADENCES.md vs the automations actually configured, STACK.md vs connections.md?
3. **Unused?** Which skills haven't fired in a month (no journal traces)? Cut or fix the trigger.
4. **Jargon creep?** Per COMMUNICATION.md's plain-language rule: which files would a stranger bounce off? Unexplained acronyms, insider shorthand.
5. **Connection drift?** Does every row in connections.md still work at its stated tier? Anything connected-in-practice but missing from the table?
6. **Memory bloat?** Is WORKING_MEMORY growing faster than memory-compact prunes it? Are there index entries pointing at nothing?

## Process

1. Answer all six questions with file-level evidence — name the file and the line, no vibes.
2. Convert findings into a punch list: each item one concrete action, sized in minutes, total under 30.
3. Anything bigger than 30 minutes total becomes a spec seed (`cortex/specs/`) instead of a punch item.
4. Deliver in chat; punch items the user accepts get applied propose-confirm style, one go for the batch.

## Output format

In chat:

    # OS audit — YYYY-MM

    | # | Question | Verdict | Evidence |
    |---|----------|---------|----------|
    | 1 | Stale | 1 file | THOUGHT_PARTNER.md bets untouched 97 days |

    ## Punch list (est. 22 min)
    - [ ] 5m — refresh THOUGHT_PARTNER.md current bets
    - [ ] 2m — fix CADENCES/automations mismatch on wrap time

    ## Spec seeds
    - [anything too big for the punch list]

## Verification before delivering

- [ ] All six questions answered with named-file evidence.
- [ ] Punch list totals under 30 minutes; bigger items became spec seeds.
- [ ] No tenant content was edited — only flagged.
- [ ] Nothing applied without an explicit go.
