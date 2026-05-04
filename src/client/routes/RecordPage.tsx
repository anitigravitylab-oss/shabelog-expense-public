import { Alert, Button, Group, Paper, Stack, Text, Textarea, Title } from "@mantine/core";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../db";
import { formatElapsed, useRecorder } from "../hooks";
import { IconMic } from "../ui/Icons";

export function RecordPage() {
  const navigate = useNavigate();
  const recorder = useRecorder();
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!recorder.blob) return;
    void createDraft({ audio: recorder.blob });
  }, [recorder.blob]);

  async function createDraft(input: { audio?: Blob; text?: string }) {
    setSaving(true);
    const now = new Date().toISOString();
    const draftId = crypto.randomUUID();
    await db.drafts.put({ id: draftId, status: "recorded", sourceText: input.text, createdAt: now, updatedAt: now });
    if (input.audio) {
      await db.recordings.put({
        id: crypto.randomUUID(),
        draftId,
        blob: input.audio,
        mimeType: input.audio.type || "audio/webm",
        durationMs: recorder.elapsedMs,
        createdAt: now
      });
    }
    navigate(`/processing/${draftId}`);
  }

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>録音</Text>
        <Title order={1}>使った内容をそのまま話してください</Title>
        <Text c="dimmed">例：コンビニでおにぎりとお茶、450円くらい</Text>
      </div>

      <Paper p="xl" ta="center" shadow="md">
        <motion.div
          animate={recorder.state === "recording" ? { scale: [1, 1.06, 1], opacity: [1, 0.86, 1] } : { scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, repeat: recorder.state === "recording" ? Infinity : 0 }}
        >
          <Button
            h={176}
            w={176}
            radius={999}
            color={recorder.state === "recording" ? "red" : "cyan"}
            c="dark.9"
            onClick={recorder.state === "recording" ? recorder.stop : recorder.start}
            disabled={!recorder.supported || saving}
            leftSection={<IconMic size={38} />}
            component={motion.button}
            whileTap={{ scale: 0.94 }}
          >
            {recorder.state === "recording" ? "停止" : "話す"}
          </Button>
        </motion.div>
        <Text mt="lg" fw={800} size="xl">
          {recorder.state === "recording" ? `聞き取り中 ${formatElapsed(recorder.elapsedMs)}` : "タップして開始"}
        </Text>
      </Paper>

      {!recorder.supported && <Alert color="red">このブラウザでは録音が使えません。テキスト入力を使ってください。</Alert>}
      {recorder.state === "error" && <Alert color="red">マイクを開始できませんでした。権限を確認してください。</Alert>}

      <Paper p="md" shadow="xs">
        <Textarea
          label="声が使えないときはテキストでもOK"
          placeholder="昨日スーパーで野菜と牛乳、1200円くらい"
          minRows={3}
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
        />
        <Group justify="flex-end" mt="md">
          <Button
            variant="light"
            disabled={!text.trim() || saving}
            onClick={() => createDraft({ text: text.trim() })}
          >
            テキストで進む
          </Button>
        </Group>
      </Paper>
    </Stack>
  );
}
