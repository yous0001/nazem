import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo, FormField, ThemeLangControls } from '../../components/shared';
import { Alert, Button, Card, CardContent, Input } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest<{ status: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('auth.forgotFailed'));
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
            {t('auth.forgotTitle')}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{t('auth.forgotSubtitle')}</p>
        </div>

        <Card className="surface-glass shadow-[var(--shadow-md)]">
          <CardContent className="space-y-4 p-6">
            {submitted ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{t('auth.forgotSent')}</p>
                <Link to="/login" className="block">
                  <Button variant="secondary" className="w-full">
                    {t('auth.backToLogin')}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <FormField id="forgot-email" label={t('auth.email')}>
                  <Input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    placeholder={t('auth.emailPlaceholder')}
                    leadingIcon={<Mail className="h-4 w-4" />}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormField>

                {error && <Alert variant="danger">{error}</Alert>}

                <Button type="submit" size="lg" loading={submitting} className="w-full">
                  {submitting ? t('auth.submitting') : t('auth.sendResetLink')}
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
