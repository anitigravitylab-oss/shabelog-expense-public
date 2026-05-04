import "@mantine/core/styles.css";
import "./styles.css";

import { MantineProvider, createTheme } from "@mantine/core";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./ui/AppShell";
import { ClarifyPage } from "./routes/ClarifyPage";
import { HistoryPage } from "./routes/HistoryPage";
import { HomePage } from "./routes/HomePage";
import { ProcessingPage } from "./routes/ProcessingPage";
import { RecordPage } from "./routes/RecordPage";
import { ReviewPage } from "./routes/ReviewPage";
import { SavedPage } from "./routes/SavedPage";
import { StatsPage } from "./routes/StatsPage";

const theme = createTheme({
  primaryColor: "cyan",
  fontFamily:
    '"Inter", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif',
  defaultRadius: "xl",
  headings: { fontWeight: "800" },
  components: {
    Button: { defaultProps: { size: "lg" } },
    Paper: { defaultProps: { radius: "xl" } }
  }
});

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/record", element: <RecordPage /> },
      { path: "/processing/:draftId", element: <ProcessingPage /> },
      { path: "/clarify/:draftId", element: <ClarifyPage /> },
      { path: "/review/:draftId", element: <ReviewPage /> },
      { path: "/saved/:expenseId", element: <SavedPage /> },
      { path: "/history", element: <HistoryPage /> },
      { path: "/stats", element: <StatsPage /> }
    ]
  }
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <RouterProvider router={router} />
    </MantineProvider>
  </StrictMode>
);
