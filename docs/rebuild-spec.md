# Rebuild spec

## One-line concept

家計簿が続かない人向けに、支出を雑に話すだけで記録できる音声支出アプリ。

## Product goals

- 入力の心理的負担を下げる
- 金額さえ分かれば保存まで進める
- 情報不足のときだけ短く聞き返す
- 1ページ完結ではなく、画面遷移で進行感を出す

## Core flow

1. Home
2. Record
3. Processing
4. Clarify (only if amount is missing)
5. Review
6. Saved

History and stats are separate destinations, not part of the core capture flow.

## Screen requirements

### Home
- Show today total
- Show current month total
- Show large primary action to start capture
- Show recent expenses

### Record
- Big tap target for recording
- Clear “listening” state
- Fallback text input

### Processing
- Full-screen progress moment
- Short reassuring copy
- On success, move automatically to next screen

### Clarify
- Show exactly one question
- Accept short answer
- Numeric answer should feel fastest

### Review
- Let the user edit amount, category, date, place, items, memo, payment method
- Save only from here

### Saved
- Give clear closure
- Offer next action

## Behavior rules

- If amount exists: ready to save
- If amount is missing: ask one short question
- If date is missing: use today
- If category is missing: infer one
- If place is missing: null
- If items are missing: empty array
- If payment method is missing: null

## Tone rules

- Calm
- Short
- Respectful
- Not guilt-inducing
- Never scolding

## Motion rules

- Motion should signal progress and responsiveness
- Recording should feel active
- Processing should feel like forward progress
- Save should feel conclusive
- Avoid theatrical animation

## Storage rules

- Keep drafts locally first
- Keep recordings locally first
- Keep final expenses locally
- Use a queue/outbox shape so sync can be added later
