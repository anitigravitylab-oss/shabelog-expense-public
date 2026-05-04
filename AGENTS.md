# AGENTS.md

## Purpose

This repository is a **public reconstruction kit** for a voice-first expense logging app.
If you are a coding agent, your goal is to preserve the product behavior and flow, not to clone any hidden infrastructure.

## Product intent

- The user should feel that logging expenses is light and forgiving.
- The user should be able to speak naturally instead of filling forms.
- The app should use a **multi-step flow**, not a single dense screen.
- The app should feel alive through transitions and responsive interactions, not through heavy custom styling.

## Non-negotiable UX rules

1. Keep the main flow split across multiple screens:
   - Home
   - Record
   - Processing
   - Clarify
   - Review
   - Saved
2. Ask a follow-up question **only when amount is missing**.
3. Ask **exactly one short follow-up question**.
4. Do not auto-save parsed results without a confirmation screen.
5. Prefer local-first storage for drafts and saved expenses.
6. Keep copy calm, short, and non-judgmental.

## Technical rules

1. Treat `src/shared/schema.ts` as the canonical data model.
2. Keep the parser integration behind a replaceable adapter boundary.
3. The adapter contract must remain compatible with `docs/parser-adapter-contract.md`.
4. Preserve the route structure unless you have a strong reason to change it.
5. Favor component primitives and motion libraries over writing lots of custom CSS.

## What may change

- The backend provider
- Hosting platform
- Persistence backend
- Audio upload strategy
- Visual theme details

## What should feel the same

- The step-by-step task flow
- The “one short question only if needed” behavior
- The review-before-save behavior
- The low-friction, low-guilt tone
- The local-first draft handling
