import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { InboxPage } from "./pages/InboxPage";
import { DraftsPage } from "./pages/DraftsPage";
import { ComposePage } from "./pages/ComposePage";
import { ContactsPage } from "./pages/ContactsPage";
import { ScheduledPage } from "./pages/ScheduledPage";
import { FollowUpsPage } from "./pages/FollowUpsPage";
import { AiAssistantPage } from "./pages/AiAssistantPage";
import { SettingsPage } from "./pages/SettingsPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/inbox" element={<InboxPage folder="inbox" />} />
              <Route path="/sent" element={<InboxPage folder="sent" />} />
              <Route path="/drafts" element={<DraftsPage />} />
              <Route path="/compose" element={<ComposePage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/scheduled" element={<ScheduledPage />} />
              <Route path="/follow-ups" element={<FollowUpsPage />} />
              <Route path="/ai-assistant" element={<AiAssistantPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
