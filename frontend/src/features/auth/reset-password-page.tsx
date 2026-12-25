import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { BrandLogo, FormField, ThemeLangControls } from '../../components/shared';
import { Alert, Button, Card, CardContent, Input } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError(t('auth.resetMissingToken'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest<{ status: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('auth.resetFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-grid-subtle relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] p-4">
      <div className="absolute end-4 top-4">
        <ThemeLangControls compact />
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" centered />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--text)]">
            {t('auth.resetTitle')}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{t('auth.resetSubtitle')}</p>
        </div>

        <Card className="surface-glass shadow-[var(--shadow-md)]">
          <CardContent className="space-y-4 p-6">
            {done ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{t('auth.resetSuccess')}</p>
                <Link to="/login" className="block">
                  <Button className="w-full">{t('auth.signIn')}</Button>
                </Link>
              </div>
            ) : !token ? (
              <div className="space-y-4">
                <Alert variant="danger">{t('auth.resetMissingToken')}</Alert>
                <Link to="/forgot-password" className="block">
                  <Button variant="secondary" className="w-full">
                    {t('auth.sendResetLink')}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <FormField id="reset-new-password" label={t('auth.newPassword')}>
                  <div className="relative flex items-center">
                    <Input
                      id="reset-new-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      placeholder={t('auth.passwordPlaceholder')}
                      leadingIcon={<Lock className="h-4 w-4" />}
                      className="pe-10"
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute end-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </FormField>

                <FormField id="reset-confirm-password" label={t('auth.confirmPassword')}>
                  <Input
                    id="reset-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    leadingIcon={<Lock className="h-4 w-4" />}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </FormField>

                {error && <Alert variant="danger">{error}</Alert>}

                <Button type="submit" size="lg" loading={submitting} className="w-full">
                  {submitting ? t('auth.submitting') : t('auth.resetSubmit')}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-[var(--muted)]">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{t('auth.backToLogin')}</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
