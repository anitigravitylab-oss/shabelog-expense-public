import { ActionIcon, Box, Container, Group, Text } from "@mantine/core";
import { IconChart, IconHome, IconList } from "./Icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Box mih="100dvh" pb={88}>
      <Container size={420} px="md" py="lg">
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </Container>

      <Container
        size={420}
        px="md"
        pos="fixed"
        left={0}
        right={0}
        bottom={16}
        style={{ zIndex: 10 }}
      >
        <Group
          justify="space-around"
          p={8}
          bg="rgba(15, 23, 42, 0.9)"
          style={{ borderRadius: 28, boxShadow: "0 18px 48px rgba(15,23,42,.28)" }}
        >
          <NavButton label="ホーム" active={location.pathname === "/"} onClick={() => navigate("/")}>
            <IconHome />
          </NavButton>
          <NavButton label="履歴" active={location.pathname === "/history"} onClick={() => navigate("/history")}>
            <IconList />
          </NavButton>
          <NavButton label="集計" active={location.pathname === "/stats"} onClick={() => navigate("/stats")}>
            <IconChart />
          </NavButton>
        </Group>
      </Container>
    </Box>
  );
}

function NavButton({
  active,
  label,
  children,
  onClick
}: {
  active: boolean;
  label: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Box ta="center">
      <ActionIcon
        variant={active ? "filled" : "subtle"}
        color={active ? "cyan" : "gray"}
        c={active ? "dark.9" : "gray.2"}
        size={46}
        radius="xl"
        onClick={onClick}
        component={motion.button}
        whileTap={{ scale: 0.92 }}
      >
        {children}
      </ActionIcon>
      <Text size="xs" c="gray.1" mt={2}>
        {label}
      </Text>
    </Box>
  );
}
