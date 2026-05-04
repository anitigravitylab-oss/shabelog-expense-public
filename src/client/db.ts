import Dexie, { type EntityTable } from "dexie";
import type { Expense, ExpenseDraft } from "../shared/schema";

export type Recording = {
  id: string;
  draftId: string;
  blob: Blob;
  mimeType: string;
  durationMs: number;
  createdAt: string;
};

export type OutboxEntry = {
  id: string;
  entityType: "expense";
  entityId: string;
  op: "upsert" | "delete";
  payload: unknown;
  retryCount: number;
  createdAt: string;
};

export const db = new Dexie("shabelog-expense") as Dexie & {
  drafts: EntityTable<ExpenseDraft, "id">;
  recordings: EntityTable<Recording, "id">;
  expenses: EntityTable<Expense, "id">;
  outbox: EntityTable<OutboxEntry, "id">;
};

db.version(1).stores({
  drafts: "id, status, createdAt, updatedAt",
  recordings: "id, draftId, createdAt",
  expenses: "id, date, category, createdAt, updatedAt",
  outbox: "id, entityType, entityId, createdAt"
});

export async function saveOutboxExpense(expense: Expense): Promise<void> {
  await db.outbox.put({
    id: crypto.randomUUID(),
    entityType: "expense",
    entityId: expense.id,
    op: "upsert",
    payload: expense,
    retryCount: 0,
    createdAt: new Date().toISOString()
  });
}
