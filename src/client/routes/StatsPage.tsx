import { Group, Paper, Progress, Stack, Text, Title } from "@mantine/core";
import { expenseCategories, todayInJapan } from "../../shared/schema";
import { formatYen, useExpenses } from "../hooks";

export function StatsPage() {
  const { expenses } = useExpenses();
  const today = todayInJapan();
  const month = today.slice(0, 7);
  const monthExpenses = expenses.filter((expense) => expense.date.startsWith(month));
  const todayTotal = expenses.filter((expense) => expense.date === today).reduce((sum, expense) => sum + expense.amount, 0);
  const monthTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const recentTotal = expenses
    .filter((expense) => new Date(`${expense.date}T00:00:00`) >= new Date(sevenDaysAgo.toDateString()))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const average = monthExpenses.length ? Math.round(monthTotal / new Set(monthExpenses.map((expense) => expense.date)).size) : 0;
  const byCategory = expenseCategories.map((category) => ({
    category,
    total: monthExpenses.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0)
  }));
  const maxCategory = Math.max(1, ...byCategory.map((row) => row.total));

  return (
    <Stack gap="lg">
      <div>
        <Text c="dimmed" fw={700}>集計</Text>
        <Title order={1}>ざっくり見える化</Title>
      </div>

      <Group grow>
        <Paper p="lg" shadow="md">
          <Text c="dimmed">今日</Text>
          <Title order={2}>{formatYen(todayTotal)}</Title>
        </Paper>
        <Paper p="lg" shadow="md">
          <Text c="dimmed">今月</Text>
          <Title order={2}>{formatYen(monthTotal)}</Title>
        </Paper>
      </Group>

      <Group grow>
        <Paper p="lg" shadow="xs">
          <Text c="dimmed">1日平均</Text>
          <Title order={3}>{formatYen(average)}</Title>
        </Paper>
        <Paper p="lg" shadow="xs">
          <Text c="dimmed">最近7日</Text>
          <Title order={3}>{formatYen(recentTotal)}</Title>
        </Paper>
      </Group>

      <Paper p="lg" shadow="xs">
        <Title order={3}>カテゴリ別</Title>
        <Stack mt="md" gap="sm">
          {byCategory.map((row) => (
            <div key={row.category}>
              <Group justify="space-between">
                <Text fw={700}>{row.category}</Text>
                <Text>{formatYen(row.total)}</Text>
              </Group>
              <Progress value={(row.total / maxCategory) * 100} color="cyan" radius="xl" />
            </div>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
