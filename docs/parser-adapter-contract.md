# Parser adapter contract

This repo ships with a mock parser implementation in `src/client/api.ts`.
If you replace it with a real backend, keep the contract below stable.

## Extract request

Input:

```ts
{
  audio?: Blob
  text?: string
  today: string
}
```

## Extract response

```ts
{
  status: "ready_to_save" | "need_followup"
  expense: {
    type: "expense"
    amount: number | null
    currency: "JPY"
    category: "食費" | "日用品" | "交通費" | "娯楽" | "交際費" | "医療" | "固定費" | "その他"
    place: string | null
    items: string[]
    memo: string
    date: string
    time: string | null
    paymentMethod: string | null
    approximate: boolean
    confidence: number
    sourceText?: string
  }
  missingFields: string[]
  followupQuestion: string | null
}
```

## Clarify request

```ts
{
  previous: PartialExpense
  answer?: string
  audio?: Blob
  today: string
}
```

## Clarify rules

- Merge the new answer into the previous partial expense
- Prefer updating only the missing amount
- If amount becomes known, return `ready_to_save`
- If amount is still unknown, return `need_followup`
- The follow-up question must stay short

## Required behavior invariants

1. Do not ask multiple questions at once
2. Do not require category before save
3. Do not require place before save
4. Do not skip the review screen
5. Return structured data, not prose

## Suggested adapter boundary

Keep the UI unaware of the backend details.
Only `src/client/api.ts` should know how parsing is implemented.
