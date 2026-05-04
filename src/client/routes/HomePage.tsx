import { Badge, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { formatYen, useExpenses } from "../hooks";
import { IconMic } from "../ui/Icons";
import { todayInJapan } from "../../shared/schema";

export function HomePage() {
  const navigate = useNavigate();
  const { expenses } = useExpenses();
  const today = todayInJapan();
  const todayTotal = expenses.filter((expense) => expense.date === today).reduce((sum, expense) => sum + expense.amount, 0);
  const month = today.slice(0, 7);
  const monthTotal = expenses
    .filter((expense) => expense.date.startsWith(month))
    .reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Badge color="dark" variant="light">しゃべログ支出</Badge>
          <Title mt="xs" order={1}>今日もざっくりでOK</Title>
        </div>
      </Group>

      <Group grow>
        <Paper p="lg" shadow="md">
          <Text size="sm" c="dimmed">今日</Text>
          <Title order={2}>{formatYen(todayTotal)}</Title>
        </Paper>
        <Paper p="lg" shadow="md">
          <Text size="sm" c="dimmed">今月</Text>
          <Title order={2}>{formatYen(monthTotal)}</Title>
        </Paper>
      </Group>

      <Button
        h={112}
        radius={32}
        color="dark"
        leftSection={<IconMic size={34} />}
        component={motion.button}
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate("/record")}
        style={{ boxShadow: "0 20px 48px rgba(15,23,42,.28)" }}
      >
        <Text fw={800} size="xl">話して記録する</Text>
      </Button>

      <Stack gap="sm">
        <Group justify="space-between">
          <Title order={3}>最近の記録</Title>
          <Button variant="subtle" size="compact-sm" onClick={() => navigate("/history")}>すべて見る</Button>
        </Group>
        {expenses.slice(0, 4).map((expense) => (
          <Paper key={expense.id} p="md" shadow="xs">
            <Group justify="space-between" wrap="nowrap">
              <div>
                <Text fw={700}>{expense.category}</Text>
                <Text size="sm" c="dimmed" lineClamp={1}>
                  {[expense.place, expense.items.join("・"), expense.memo].filter(Boolean).join(" / ")}
                </Text>
              </div>
              <Text fw={900}>{formatYen(expense.amount)}</Text>
            </Group>
          </Paper>
        ))}
        {expenses.length === 0 && (
          <Paper p="xl" bg="white" ta="center">
            <Text fw={700}>まだ記録はありません</Text>
            <Text c="dimmed" size="sm">最初の1件で、ここが動き出します。</Text>
          </Paper>
        )}
      </Stack>
    </Stack>
  );
}
