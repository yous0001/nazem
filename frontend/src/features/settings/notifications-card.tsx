import { Bell, BellRing } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '../../components/shared';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
} from '../../components/ui';
import { isPushSupported, sendTestPush, subscribeToPush } from '../../lib/push-notifications';

interface NotificationsCardProps {
  accessToken: string;
  enabled: boolean;
  reminderMinutesBefore: number;
  onChangeEnabled: (enabled: boolean) => void;
  onChangeLeadTime: (minutes: number) => void;
}

export function NotificationsCard({
  accessToken,
  enabled,
  reminderMinutesBefore,
  onChangeEnabled,
  onChangeLeadTime,
}: NotificationsCardProps) {
  const { t } = useTranslation();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleEnablePush = async (): Promise<void> => {
    setBusy(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const result = await subscribeToPush(accessToken);
      if (result.ok) {
        onChangeEnabled(true);
        setStatusMessage(t('settings.pushEnabled'));
      } else if (result.reason === 'unconfigured') {
        setErrorMessage(t('settings.pushUnconfigured'));
      } else if (result.reason === 'denied') {
        setErrorMessage(t('settings.pushDenied'));
      } else {
        setErrorMessage(t('settings.pushUnsupported'));
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t('settings.pushFailed'));
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async (): Promise<void> => {
    setBusy(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await sendTestPush(accessToken);
      setStatusMessage(
        res.sent > 0 ? t('settings.pushTestSent') : t('settings.pushNoDevices'),
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t('settings.pushFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('settings.notificationsTitle')}</span>
        </CardTitle>
        <CardDescription>{t('settings.notificationsDesc')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="pref-reminder-lead" label={t('settings.reminderLeadTime')}>
            <Select
              id="pref-reminder-lead"
              value={String(reminderMinutesBefore)}
              onChange={(e) => onChangeLeadTime(Number(e.target.value))}
            >
              <option value="0">{t('settings.atStart')}</option>
              <option value="5">5m</option>
              <option value="10">10m</option>
              <option value="15">15m</option>
              <option value="30">30m</option>
            </Select>
          </FormField>

          <div className="flex flex-wrap items-end gap-2">
            <Button
              type="button"
              variant={enabled ? 'secondary' : 'primary'}
              disabled={busy || !isPushSupported()}
              onClick={() => void handleEnablePush()}
            >
              <BellRing className="h-4 w-4" aria-hidden="true" />
              <span>{t('settings.enablePush')}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void handleTest()}
            >
              {t('settings.sendTestPush')}
            </Button>
          </div>
        </div>

        {statusMessage && <Alert variant="success">{statusMessage}</Alert>}
        {errorMessage && <Alert variant="warning">{errorMessage}</Alert>}
      </CardContent>
    </Card>
  );
}
