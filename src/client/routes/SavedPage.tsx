import { Button, Paper, Stack, Text, Title } from "@mantine/core";
import { motion } from "motion/react";
import { useNavigate, useParams } from "react-router-dom";

export function SavedPage() {
  const navigate = useNavigate();
  const { expenseId } = useParams();

  return (
    <Stack gap="lg" ta="center">
      <Paper p={40} shadow="md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 18 }}
          style={{
            width: 112,
            height: 112,
            margin: "0 auto",
            borderRadius: 999,
            display: "grid",
            placeItems: "center",
            background: "#22d3ee",
            color: "#0f172a",
            fontSize: 56,
            fontWeight: 900
          }}
        >
          ✓
        </motion.div>
        <Title mt="xl" order={1}>保存しました</Title>
        <Text c="dimmed">1件追加されました。</Text>
        <Text mt="xs" size="xs" c="dimmed">ID: {expenseId}</Text>
      </Paper>
      <Button color="dark" onClick={() => navigate("/record")}>続けて記録する</Button>
      <Button variant="subtle" onClick={() => navigate("/")}>ホームへ</Button>
    </Stack>
  );
}
