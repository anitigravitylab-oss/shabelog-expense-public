# Implementation notes

## Route map

- `/` home
- `/record` capture
- `/processing/:draftId` parse in progress
- `/clarify/:draftId` one-question follow-up
- `/review/:draftId` edit and confirm
- `/saved/:expenseId` success state
- `/history` saved list
- `/stats` lightweight aggregate view

## State model

- `drafts`: parser state and partial expense state
- `recordings`: local audio blobs
- `expenses`: final saved records
- `outbox`: future sync queue

## Why the app feels like it progresses

- Separate screens for each major moment
- Automatic forward navigation after parse succeeds
- Full-screen processing state
- Distinct save success screen

## Why the styling stays light

- Component library handles most visual structure
- Motion handles responsiveness and transitions
- Only a tiny amount of custom stylesheet code is used

## Recommended extension points

1. Replace the mock parser with a real backend
2. Add a sync layer behind the outbox shape
3. Add account support later
4. Add richer analytics later

## What not to collapse

Do not merge record, processing, clarify, and review into one crowded page.
That will reduce the feeling of progress and make the product feel heavier.
