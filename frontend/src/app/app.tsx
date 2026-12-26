import { NotificationPrompt, PwaPrompt, ReminderWatcher, ToastHost } from '../components/shared';
import { AppProviders } from './providers/app-providers';
import { AppRouter } from './router/app-router';

export function App() {
  return (
    <AppProviders>
      <AppRouter />
      <PwaPrompt />
      <NotificationPrompt />
      <ReminderWatcher />
      <ToastHost />
    </AppProviders>
  );
}
