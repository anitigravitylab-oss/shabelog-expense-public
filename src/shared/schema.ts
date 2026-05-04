import { z } from "zod";

export const expenseCategories = [
  "食費",
  "日用品",
  "交通費",
  "娯楽",
  "交際費",
  "医療",
  "固定費",
  "その他"
] as const;

export const expenseSchema = z.object({
  id: z.string(),
  type: z.literal("expense"),
  amount: z.number().int().positive(),
  currency: z.literal("JPY"),
  category: z.enum(expenseCategories),
  place: z.string().nullable(),
  items: z.array(z.string()),
  memo: z.string(),
  date: z.string(),
  time: z.string().nullable(),
  paymentMethod: z.string().nullable(),
  approximate: z.boolean(),
  confidence: z.number().min(0).max(1),
  sourceText: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const partialExpenseSchema = expenseSchema
  .omit({ amount: true, id: true, createdAt: true, updatedAt: true })
  .extend({
    amount: z.number().int().positive().nullable()
  });

export const aiExpenseResponseSchema = z.object({
  status: z.enum(["ready_to_save", "need_followup"]),
  expense: partialExpenseSchema,
  missingFields: z.array(z.string()),
  followupQuestion: z.string().nullable()
});

export type ExpenseCategory = (typeof expenseCategories)[number];
export type Expense = z.infer<typeof expenseSchema>;
export type PartialExpense = z.infer<typeof partialExpenseSchema>;
export type AiExpenseResponse = z.infer<typeof aiExpenseResponseSchema>;

export type DraftStatus =
  | "recorded"
  | "processing"
  | "need_followup"
  | "ready_to_save"
  | "saved"
  | "failed";

export type ExpenseDraft = {
  id: string;
  status: DraftStatus;
  expense?: PartialExpense;
  followupQuestion?: string | null;
  missingFields?: string[];
  sourceText?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
};

export function createExpenseFromPartial(partial: PartialExpense, sourceText?: string): Expense {
  if (partial.amount == null) {
    throw new Error("amount is required to create an expense");
  }

  const now = new Date().toISOString();
  return {
    ...partial,
    id: crypto.randomUUID(),
    type: "expense",
    amount: partial.amount,
    sourceText,
    createdAt: now,
    updatedAt: now
  };
}

export function todayInJapan(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}
