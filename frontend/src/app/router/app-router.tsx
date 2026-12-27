import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Skeleton } from '../../components/ui';
import { LandingPage } from '../../features/landing/landing-page';
import { AppShell } from '../../layouts/app-shell';
import { useRouteSeo } from '../../lib/seo';

const AdminPage = lazy(() =>
  import('../../features/admin/admin-page').then((m) => ({ default: m.AdminPage })),
);
const AnalyticsPage = lazy(() =>
  import('../../features/analytics/analytics-page').then((m) => ({ default: m.AnalyticsPage })),
);
const AuthPage = lazy(() =>
  import('../../features/auth/auth-page').then((m) => ({ default: m.AuthPage })),
);
const CalendarPage = lazy(() =>
  import('../../features/calendar/calendar-page').then((m) => ({ default: m.CalendarPage })),
);
const CategoriesPage = lazy(() =>
  import('../../features/categories/categories-page').then((m) => ({ default: m.CategoriesPage })),
);
const FocusPage = lazy(() =>
  import('../../features/focus/focus-page').then((m) => ({ default: m.FocusPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../../features/auth/forgot-password-page').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const NotificationsPage = lazy(() =>
  import('../../features/notifications/notifications-page').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('../../features/auth/reset-password-page').then((m) => ({ default: m.ResetPasswordPage })),
);
const ProfilePage = lazy(() =>
  import('../../features/profile/profile-page').then((m) => ({ default: m.ProfilePage })),
);
const SettingsPage = lazy(() =>
  import('../../features/settings/settings-page').then((m) => ({ default: m.SettingsPage })),
);
const TasksPage = lazy(() =>
  import('../../features/tasks/tasks-page').then((m) => ({ default: m.TasksPage })),
);
const TimelinePage = lazy(() =>
  import('../../features/timeline/timeline-page').then((m) => ({ default: m.TimelinePage })),
);

function RouteFallback() {
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <Skeleton className="h-10 w-48 rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

function InboxRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/tasks${search}`} replace />;
}

export function AppRouter() {
  useRouteSeo();
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<AppShell />}>
          <Route path="/today" element={<TimelinePage />} />
          <Route path="/day/:date" element={<TimelinePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/inbox" element={<InboxRedirect />} />
          <Route path="/tasks" element={<TasksPage mode="tasks" />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
