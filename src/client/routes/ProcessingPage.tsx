import { Alert, Button, Loader, Paper, Progress, Stack, Text, Title } from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { extractExpense } from "../api";
import { db } from "../db";
import { todayInJapan } from "../../shared/schema";

export function ProcessingPage() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftId) return;
    let active = true;

    async function run() {
      try {
        await db.drafts.update(draftId!, { status: "processing", updatedAt: new Date().toISOString() });
        const draft = await db.drafts.get(draftId!);
        const recording = await db.recordings.where("draftId").equals(draftId!).first();
        const result = await extractExpense({
          audio: recording?.blob,
          text: draft?.sourceText,
          today: todayInJapan()
        });
        if (!active) return;
        await db.drafts.update(draftId!, {
          status: result.status,
          expense: result.expense,
          missingFields: result.missingFields,
          followupQuestion: result.followupQuestion,
          updatedAt: new Date().toISOString()
        });
        navigate(result.status === "need_followup" ? `/clarify/${draftId}` : `/review/${draftId}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : "解析に失敗しました";
        setError(message);
        await db.drafts.update(draftId!, { status: "failed", error: message, updatedAt: new Date().toISOString() });
      }
    }

    void run();
    return () => {
      active = false;
    };
  }, [draftId, navigate]);

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>解析</Text>
        <Title order={1}>AIが整理しています</Title>
        <Text c="dimmed">金額・カテゴリ・メモをざっくり整えます。</Text>
      </div>
      <Paper p="xl" ta="center" shadow="md">
        <Loader size={64} color="cyan" />
        <Progress mt="xl" value={error ? 100 : 62} animated={!error} radius="xl" />
        <Text mt="md" fw={800}>{error ? "止まりました" : "あと少しです"}</Text>
      </Paper>
      {error && (
        <Alert color="red">
          <Text fw={700}>解析できませんでした</Text>
          <Text size="sm">{error}</Text>
          <Button mt="md" variant="light" onClick={() => navigate("/record")}>録音からやり直す</Button>
        </Alert>
      )}
    </Stack>
  );
}
