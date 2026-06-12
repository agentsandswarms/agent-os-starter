# SETUP.md — Five questions, fifteen minutes

This is the whole onboarding. Answer five questions, drop the answers into the files named below, and the OS is live. Don't aim for completeness — aim for honest first drafts. The OS is built to deepen through use, not through a long interview.

You can answer these yourself in an editor, or — better — start an agent session, paste this file, and let the agent interview you and write the files. Sample answers below use **Ana Flores**, a product manager at the fictional **Acme Sky** (weather-risk analytics for event venues), so you can see the expected register.

---

## Question 1 — Who are you and what do you do?

**Why it matters:** Every brief, draft, and prioritization call the agent makes is downstream of knowing whose life it's operating in. Two honest paragraphs beat a résumé.

**Where it goes:** `cortex/identity/USER.md`

**Example answer:**

> I'm Ana, the only PM at Acme Sky — five people selling weather-risk analytics to event venues. I own the roadmap and most customer conversations.
> Right now I'm trying to get our venue onboarding flow from "founder does it by hand" to self-serve before the summer event season.

## Question 2 — What should your assistant be like?

**Why it matters:** This sets the assistant's name, its job, and its default posture — whether it acts and reports, or proposes and waits. Getting posture explicit up front prevents both an over-eager agent and a uselessly timid one.

**Where it goes:** `cortex/identity/AGENT.md` (name, job, posture) and `cortex/identity/COMMUNICATION.md` (voice, format, when to interrupt)

**Example answer:**

> Call it Skye. Its job: keep my mornings clear by having the day already triaged before I sit down.
> Posture: proactive on reading and summarizing, ask-first on anything that leaves my machine. Talk to me in plain English, short paragraphs, no acronym soup.

## Question 3 — What are your hard rules?

**Why it matters:** These are the lines the agent may never cross without asking, and the small set of actions it may take without asking. Everything not listed defaults to propose-then-confirm.

**Where it goes:** `cortex/identity/RULES.md`

**Example answer:**

> Never send email, post messages, or touch the issue tracker on my behalf without showing me the exact content first.
> Auto-approved: writing to my own journal and task files, reading anything already connected.
> Never mention one client's numbers in another client's context.

## Question 4 — What contexts do you operate in?

**Why it matters:** Tenants are the OS's isolation walls — work, personal, a side project. The agent confirms one at session start and never blends them. Most people need two; one is fine to start.

**Where it goes:** `tenants/` — `personal` exists already as the default. For each extra context, copy `tenants/_template/` to `tenants/<name>/` and fill in its README.

**Example answer:**

> Two tenants: `personal` (health, finances, the woodworking hobby) and `acme-sky` (everything work).
> Hard wall: nothing from Acme Sky customer conversations ever shows up in personal notes, and vice versa.

## Question 5 — What does a normal week look like?

**Why it matters:** The agent schedules itself around your rhythm — when the morning brief lands, which days are for deep work versus meetings, when the weekly plan runs. Without this it guesses, badly.

**Where it goes:** `cortex/context/CADENCES.md`

**Example answer:**

> Maker days Tuesday and Thursday — no meetings before 2pm, brief can be terse. Monday/Wednesday/Friday are tactical: customer calls and team syncs.
> Brief at 7am my time on workdays; weekly plan Sunday evening. Saturdays are fully off — no automations.

---

## Progressive discovery

That's the whole interview. Everything else — decision frameworks, connection tiers, memory entries, more skills — fills in as you work. Skills are written to ask for what they're missing: the first time you run `prep`, it will ask about the attendees it doesn't know; the first `weekly-plan` will notice an empty `FRAMEWORKS.md` and offer to draft one from how you actually decided things that week. Let the OS earn its detail.

## After the five questions

1. **Wire your agent.** One pointer file per tool — see the wiring contract table in [`README.md`](README.md). For Claude Code:

   ```bash
   mkdir -p ~/.claude && echo '@~/agent-os-starter/AGENTS.md' > ~/.claude/CLAUDE.md
   ```

2. **Optional — connect AISMemory** as the hosted memory surface (local markdown stays the source of truth). Instructions in [`docs/ais.md`](docs/ais.md).

3. **Optional — start the dashboard:**

   ```bash
   node dashboard/server.js
   ```

   Then open `http://127.0.0.1:7140`. Details in [`dashboard/README.md`](dashboard/README.md).

Then start a session with the boot message from the README's Bootstrap section, and run your first `morning brief`.
