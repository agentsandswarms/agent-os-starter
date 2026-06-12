---
name: draft
description: Ghost-write in the user's voice — messages, emails, docs, replies — per COMMUNICATION.md. Always proposes; never sends.
---

## Trigger phrases / automation

- **Manual only:** "draft a reply to...", "write the email to Jordan", "ghost-write the update", "what should I say back"

## Tenant scope

**Active tenant.** Voice is shared (it's one person), but facts, names, and threads come only from the active tenant's context.

## Inputs

- `cortex/identity/COMMUNICATION.md` — voice, register, format preferences
- `cortex/identity/USER.md` — who's speaking
- The thread/context being replied to, provided or pulled from the relevant connector (read-only)
- `tenants/<active>/` — facts the draft relies on
- `cortex/memory/relationships/` — how the user talks with this person, if noted

## Process

1. Confirm the audience and the job of the message ("get Jordan to approve the pricing test" beats "reply to Jordan").
2. Pull the voice rules from COMMUNICATION.md — register, length habits, sign-off, the plain-language rule.
3. Draft. Match how the user actually writes, not generic professional tone. One version by default; offer a sharper/softer variant only when the stakes are unclear.
4. Mark anything uncertain with `[CHECK: ...]` inline rather than guessing facts.
5. Deliver the draft in chat. **Never send, post, or save to the external system** — sending is the user's act, always (RULES.md; this skill has no exceptions).

## Output format

In chat:

    Draft — to Riley Chen, goal: get the churn numbers by Thursday

    ---
    [the draft, ready to paste]
    ---

    [CHECK: did Sam's mockups actually go out Tuesday?]
    Variant available: firmer deadline framing — say "sharper".

## Verification before delivering

- [ ] Audience and goal confirmed or explicitly stated in the header.
- [ ] Voice matches COMMUNICATION.md (register, length, sign-off) — not generic.
- [ ] Every fact in the draft traces to provided context; unknowns are `[CHECK]`-marked, not invented.
- [ ] Nothing was sent, posted, scheduled, or saved externally.
