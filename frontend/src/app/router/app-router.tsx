import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminPage } from '../../features/admin/admin-page';
import { AnalyticsPage } from '../../features/analytics/analytics-page';
import { AuthPage } from '../../features/auth/auth-page';
import { CalendarPage } from '../../features/calendar/calendar-page';
import { FocusPage } from '../../features/focus/focus-page';
import { ForgotPasswordPage } from '../../features/auth/forgot-password-page';
import { ResetPasswordPage } from '../../features/auth/reset-password-page';
import { LandingPage } from '../../features/landing/landing-page';
import { ProfilePage } from '../../features/profile/profile-page';
import { SettingsPage } from '../../features/settings/settings-page';
import { TasksPage } from '../../features/tasks/tasks-page';
import { TimelinePage } from '../../features/timeline/timeline-page';
import { AppShell } from '../../layouts/app-shell';
import { useRouteSeo } from '../../lib/seo';

export function AppRouter() {
  useRouteSeo();
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<AppShell />}>
        <Route path="/today" element={<TimelinePage />} />
        <Route path="/day/:date" element={<TimelinePage />} />
        <Route path="/inbox" element={<TasksPage mode="inbox" />} />
        <Route path="/tasks" element={<TasksPage mode="tasks" />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/focus" element={<FocusPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/today" replace />} />
      </Route>
    </Routes>
  );
}
