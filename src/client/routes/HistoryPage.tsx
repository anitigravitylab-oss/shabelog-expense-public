import { ActionIcon, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { motion } from "motion/react";
import { db } from "../db";
import { formatYen, useExpenses } from "../hooks";

export function HistoryPage() {
  const { expenses, refresh } = useExpenses();
  const grouped = expenses.reduce<Record<string, typeof expenses>>((acc, expense) => {
    acc[expense.date] ??= [];
    acc[expense.date].push(expense);
    return acc;
  }, {});

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>履歴</Text>
        <Title order={1}>残した支出</Title>
      </div>

      {Object.entries(grouped).map(([date, rows]) => (
        <Stack key={date} gap="sm">
          <Text fw={800}>{date}</Text>
          {rows.map((expense) => (
            <Paper key={expense.id} p="md" shadow="xs">
              <Group justify="space-between" align="center" wrap="nowrap">
                <div>
                  <Group gap="xs">
                    <Text fw={800}>{expense.category}</Text>
                    <Text fw={900}>{formatYen(expense.amount)}</Text>
                  </Group>
                  <Text size="sm" c="dimmed" lineClamp={2}>
                    {[expense.place, expense.items.join("・"), expense.memo].filter(Boolean).join(" / ")}
                  </Text>
                </div>
                <ActionIcon
                  variant="light"
                  color="red"
                  radius="xl"
                  component={motion.button}
                  whileTap={{ scale: 0.9 }}
                  onClick={async () => {
                    await db.expenses.delete(expense.id);
                    await refresh();
                  }}
                >
                  ×
                </ActionIcon>
              </Group>
            </Paper>
          ))}
        </Stack>
      ))}

      {expenses.length === 0 && (
        <Paper p="xl" ta="center">
          <Title order={3}>まだ記録はありません</Title>
          <Text c="dimmed">話して保存すると、ここに並びます。</Text>
          <Button mt="lg" component="a" href="/record" color="dark">最初の1件を記録する</Button>
        </Paper>
      )}
    </Stack>
  );
}
