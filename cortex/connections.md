# connections.md — External systems, tiered

The authoritative inventory of every external system any agent in this OS may touch, and how much it may do there. If a system is not in the table below, the agent treats it as unconnected — no exceptions for "it was connected last week."

## The tier model

Tiers describe blast radius, not trust. Each tier includes everything below it.

| Tier | Name | The agent may... | Example |
|---|---|---|---|
| **T0** | Read-only, public | Read information anyone could read | Public web pages, published docs |
| **T1** | Read-only, private | Read your private data in that system | Read your calendar, read your inbox |
| **T2** | Write, internal | Create and edit artifacts that stay inside the system as drafts or private items — nothing leaves | Draft an email, comment on your own ticket notes |
| **T3** | Act, supervised | Take externally visible actions, each behind a per-action confirmation | Send a message after an explicit "yes, send" |
| **T4** | Act as you | Take externally visible actions autonomously, within a scoped standing grant | Auto-reply to scheduling emails matching a defined rule |

Two consequences worth spelling out:

- **T3 vs T2:** the confirmation in T3 is per action, not per session. "Send these five" is five confirmations or one explicit batch approval that names all five.
- **T4 is rare by design.** A T4 grant must name the system, the exact action class, and its limits — "T4 for everything" is not a grant, it's an outage waiting to happen.

## Inventory

| System | Tier | Auth | Status | Notes |
|---|---|---|---|---|
| _(none yet — add a row per connected system)_ | | | | |

Conventions: **Auth** is how access is held (API key, OAuth, MCP server name) — name the mechanism, never paste a secret here. **Status** is `active`, `degraded`, or `revoked`. **Notes** carries scope limits and the date the tier was granted.

## Promotion rule

Moving a connection **up** a tier requires an explicit human gate: the user says, in so many words, that this system moves from Tn to Tn+1, and the table row is updated with the date. An agent never self-promotes a connection — not because a task needs it, not because the capability turns out to be technically available, not because a previous session seemed to imply it. If a task needs a higher tier, the agent's move is to ask, and "no" leaves the tier where it was.

Demotion is the opposite: any agent may demote or mark a connection `degraded`/`revoked` on its own initiative the moment something looks wrong, and note why.
