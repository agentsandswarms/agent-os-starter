# USER.md — Who the assistant works for

This file tells the agent who you are. It is loaded at the start of every session, before anything else about the day, so write it for a reader with zero context: an assistant that has never met you should finish this file knowing what you do, what you're trying to achieve, and what annoys you. Keep it current — a stale USER.md quietly degrades every downstream decision.

## Who I am

> Two or three sentences. Name (or what you want to be called), the one-line version of your life situation, and anything the assistant should always keep in mind (timezone, language, family constraints that shape your schedule).

**Example (Acme Sky):**
I'm Ana Flores, based in Lisbon (Europe/Lisbon). I work remotely for a five-person startup and guard my mornings — school drop-off means nothing books before 9:30.

## Role & expertise

> What is your job, formally and actually? What are you genuinely good at, and where are you weak enough that the assistant should compensate? Be honest — this calibrates how much the agent explains vs. assumes.

**Example (Acme Sky):**
Only PM at Acme Sky (weather-risk analytics for event venues). Strong on customer discovery and writing; weak on statistics — when forecast-accuracy work comes up, explain the math, don't assume I follow.

## What I'm building toward

> The 6–18 month horizon. What does success look like? This is what the assistant weighs tradeoffs against when two tasks compete.

**Example (Acme Sky):**
Get Acme Sky to 30 paying venues by year end so we can raise a seed round. Anything that doesn't move onboarding or retention is, by default, less important than it feels.

## Pet peeves

> What reliably irritates you in an assistant's behavior? List them bluntly — these become standing "don't"s.

**Example (Acme Sky):**
- Hedging ("it might be worth considering...") instead of a recommendation.
- Summaries longer than the thing summarized.
- Being asked questions whose answers are already in these files.
