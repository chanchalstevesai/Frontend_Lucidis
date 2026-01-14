// src/App.tsx
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { PrivateRoute } from "./components/layout/PrivateRoute";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { WorkspaceDashboard } from "./pages/dashboard/WorkspaceDashboard";
import { InboxPage } from "./pages/inbox/InboxPage";
import { UserRole, Permission } from "./types/user.types";
import { LoginPage } from "./pages/auth/Login";
import { AccountDashboard } from "./pages/dashboard/AccountDashboard";
import { AppOwnerDashboard } from "./pages/dashboard/AppOwnerDashboard";
import ConversationPage from "./pages/inbox/ConversationPage";
import RegisterAppOwner from "./pages/auth/RegisterAppOwner";
import RegisterUser from "./pages/auth/RegisterUser";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterAppOwner />} />
          <Route path="/register/user" element={<RegisterUser />} />

          {/* Protected routes */}
          <Route element={<PrivateRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Default dashboard (can later be made role-aware) */}
              <Route path="/dashboard" element={<AppOwnerDashboard />} />
              <Route
                path="/dashboard/app-owner"
                element={
                  <PrivateRoute requiredRoles={[UserRole.APP_OWNER]}>
                    <AppOwnerDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/dashboard/account/:accountId"
                element={
                  <PrivateRoute requiredRoles={[UserRole.ACCOUNT_ADMIN]}>
                    <AccountDashboard />
                  </PrivateRoute>
                }
              />
              // Add this route in App.tsx:
              <Route
                path="/inbox/:conversationId"
                element={
                  <PrivateRoute
                    requiredPermissions={[Permission.VIEW_ASSIGNED_EMAILS]}
                  >
                    <ConversationPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/dashboard/workspace/:workspaceId"
                element={
                  <PrivateRoute requiredRoles={[UserRole.WORKSPACE_MANAGER]}>
                    <WorkspaceDashboard />
                  </PrivateRoute>
                }
              />
              {/* Inbox routes */}
              <Route
                path="/inbox"
                element={
                  <PrivateRoute
                    requiredPermissions={[Permission.VIEW_ASSIGNED_EMAILS]}
                  >
                    <InboxPage />
                  </PrivateRoute>
                }
              />
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
