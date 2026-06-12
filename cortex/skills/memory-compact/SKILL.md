---
name: memory-compact
description: Weekly memory hygiene — review WORKING_MEMORY, promote what deserves to last into long-term layers, prune the rest. Propose-confirm.
---

## Trigger phrases / automation

- **Automated** weekly (see `cortex/context/CADENCES.md`).
- **Manual:** "compact memory", "memory cleanup", "review working memory"

## Tenant scope

**Cross-tenant read, scoped writes.** The working-memory review spans everything; each promoted entry lands in the layer (and tenant space, if tenant-specific) it belongs to.

## Inputs

- `cortex/memory/WORKING_MEMORY.md` — the review queue
- `cortex/memory/LONG_TERM_MEMORY.md`, `decisions/`, `learnings/`, `relationships/` — promotion targets
- `cortex/memory/MEMORY.md` — the index, updated for every promotion
- AISMemory, if connected — promotions sync there; local files remain the source of truth

## Process

1. Read every WORKING_MEMORY entry. For each, exactly one verdict:
   - **Promote** — still true and worth keeping → `LONG_TERM_MEMORY.md` (durable fact), `decisions/` (choice + why), `learnings/` (lesson + how to apply), or `relationships/` (person context).
   - **Keep working** — still in play, under 30 days old. Stays.
   - **Prune** — expired, superseded, or wrong. Deleted, with one-line reason in the proposal.
2. Rewrite promotions to stand alone: a stranger (or a future agent with no thread) must understand them without the original conversation.
3. Update `MEMORY.md` index lines for everything promoted.
4. Present the full compaction as one proposal: promotions (with target), prunes (with reason), keeps (count only). Apply on an explicit go.

## Output format

In chat:

    # Memory compaction — YYYY-MM-DD

    ## Promote (3)
    - "Jordan approved the usage-based pricing test" → decisions/ (rewritten: context, choice, why)

    ## Prune (5)
    - "Demo prep for the 06-02 call" — event passed, nothing durable

    ## Keep working (4)

    Say "go" to apply, or name entries to handle differently.

## Verification before delivering

- [ ] Every WORKING_MEMORY entry got exactly one verdict — none skipped.
- [ ] Promoted entries are self-contained after rewriting.
- [ ] MEMORY.md index updated for every promotion.
- [ ] Tenant-specific memories landed in tenant space, not the shared layer.
- [ ] Nothing applied without an explicit go.
