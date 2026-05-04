import {
  Alert,
  Button,
  Checkbox,
  Group,
  NumberInput,
  Paper,
  Select,
  Stack,
  TagsInput,
  Text,
  TextInput,
  Textarea,
  Title
} from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createExpenseFromPartial,
  expenseCategories,
  type ExpenseCategory,
  type ExpenseDraft,
  type PartialExpense
} from "../../shared/schema";
import { db, saveOutboxExpense } from "../db";

export function ReviewPage() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<ExpenseDraft | null>(null);
  const [expense, setExpense] = useState<PartialExpense | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftId) return;
    void db.drafts.get(draftId).then((row) => {
      setDraft(row ?? null);
      setExpense(row?.expense ?? null);
    });
  }, [draftId]);

  async function save() {
    if (!draftId || !expense) return;
    setError(null);
    try {
      const finalExpense = createExpenseFromPartial(expense, draft?.sourceText);
      await db.expenses.put(finalExpense);
      await saveOutboxExpense(finalExpense);
      await db.drafts.update(draftId, { status: "saved", updatedAt: new Date().toISOString() });
      navigate(`/saved/${finalExpense.id}`);
    } catch {
      setError("金額が入っていません。金額だけ入力すると保存できます。");
    }
  }

  if (!expense) {
    return (
      <Stack>
        <Title order={1}>確認できる内容がありません</Title>
        <Button onClick={() => navigate("/record")}>録音する</Button>
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>確認</Text>
        <Title order={1}>この内容で保存しますか？</Title>
        <Text c="dimmed">あとで編集できます。</Text>
      </div>

      <Paper p="lg" shadow="md">
        <Stack>
          <NumberInput
            label="金額"
            value={expense.amount ?? undefined}
            min={1}
            suffix=" 円"
            thousandSeparator=","
            size="lg"
            onChange={(value) =>
              setExpense({ ...expense, amount: typeof value === "number" ? Math.round(value) : null })
            }
          />
          <Select
            label="カテゴリ"
            data={[...expenseCategories]}
            value={expense.category}
            onChange={(value) => setExpense({ ...expense, category: (value ?? "その他") as ExpenseCategory })}
          />
          <TextInput
            label="日付"
            type="date"
            value={expense.date}
            onChange={(event) => setExpense({ ...expense, date: event.currentTarget.value })}
          />
          <TextInput
            label="場所"
            placeholder="コンビニ"
            value={expense.place ?? ""}
            onChange={(event) => setExpense({ ...expense, place: event.currentTarget.value || null })}
          />
          <TagsInput
            label="品目"
            value={expense.items}
            onChange={(items) => setExpense({ ...expense, items })}
            placeholder="おにぎり、コーヒー"
          />
          <TextInput
            label="支払い方法"
            placeholder="現金 / クレカ / IC など"
            value={expense.paymentMethod ?? ""}
            onChange={(event) => setExpense({ ...expense, paymentMethod: event.currentTarget.value || null })}
          />
          <Textarea
            label="メモ"
            minRows={3}
            value={expense.memo}
            onChange={(event) => setExpense({ ...expense, memo: event.currentTarget.value })}
          />
          <Checkbox
            label="ざっくり金額"
            checked={expense.approximate}
            onChange={(event) => setExpense({ ...expense, approximate: event.currentTarget.checked })}
          />
        </Stack>
      </Paper>

      {error && <Alert color="red">{error}</Alert>}

      <Group grow>
        <Button variant="light" color="gray" onClick={() => navigate("/")}>破棄</Button>
        <Button color="dark" onClick={save}>保存する</Button>
      </Group>
    </Stack>
  );
}
