import { Alert, Button, Group, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { clarifyExpense } from "../api";
import { db } from "../db";
import { todayInJapan, type ExpenseDraft } from "../../shared/schema";

export function ClarifyPage() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<ExpenseDraft | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftId) return;
    void db.drafts.get(draftId).then((row) => setDraft(row ?? null));
  }, [draftId]);

  async function submit() {
    if (!draftId || !draft?.expense || !answer.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await clarifyExpense({
        previous: draft.expense,
        answer: answer.trim(),
        today: todayInJapan()
      });
      await db.drafts.update(draftId, {
        status: result.status,
        expense: result.expense,
        missingFields: result.missingFields,
        followupQuestion: result.followupQuestion,
        updatedAt: new Date().toISOString()
      });
      navigate(result.status === "ready_to_save" ? `/review/${draftId}` : `/review/${draftId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "回答を反映できませんでした");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>確認を1つだけ</Text>
        <Title order={1}>{draft?.followupQuestion ?? "だいたいいくら使いましたか？"}</Title>
        <Text c="dimmed">短く答えるだけで大丈夫です。</Text>
      </div>

      <Paper p="lg" shadow="md">
        <TextInput
          label="回答"
          placeholder="600円くらい"
          value={answer}
          onChange={(event) => setAnswer(event.currentTarget.value)}
          size="lg"
          inputMode="numeric"
          autoFocus
        />
        <Group mt="lg" grow>
          <Button variant="light" onClick={() => navigate("/record")}>キャンセル</Button>
          <Button onClick={submit} loading={loading} disabled={!answer.trim()}>反映する</Button>
        </Group>
      </Paper>

      {error && <Alert color="red">{error}</Alert>}
    </Stack>
  );
}
