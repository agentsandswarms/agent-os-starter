# Spec: <topic>

**Status:** draft | agreed | retired
**Date:** YYYY-MM-DD

## What this covers

> One short paragraph: the behavior being specified, and why ambiguity here would be costly.

## Requirements (EARS)

Write each requirement as a single sentence in the matching shape. Delete the stubs you don't need; most specs use two or three of the four.

### Ubiquitous — always true

> Shape: *The `<system>` shall `<response>`.*

- The `<system>` shall `<response>`.
- _(example: The morning brief shall fit on one page.)_

### Event-driven — fires on a trigger

> Shape: *When `<trigger>`, the `<system>` shall `<response>`.*

- When `<trigger>`, the `<system>` shall `<response>`.
- _(example: When a new SKY-### ticket mentions a tracked priority, the assistant shall add it to that priority's card notes.)_

### State-driven — holds while a condition lasts

> Shape: *While `<state>`, the `<system>` shall `<response>`.*

- While `<state>`, the `<system>` shall `<response>`.
- _(example: While the day type is "off", the assistant shall not run any automation.)_

### Unwanted behavior — failure modes and their handling

> Shape: *If `<undesired condition>`, then the `<system>` shall `<response>`.*

- If `<undesired condition>`, then the `<system>` shall `<response>`.
- _(example: If the calendar connector is unreachable, then the brief shall say so rather than show an empty calendar.)_

## Acceptance criteria

> How you'll know the spec is met — concrete checks, each verifiable in under a minute.

- [ ] <check>

## Non-goals

> What this spec deliberately does not cover, so nobody "helpfully" builds it.

- <non-goal>
