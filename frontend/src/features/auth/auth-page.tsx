import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo, FormField, ThemeLangControls } from '../../components/shared';
import { Alert, Button, Card, CardContent, Input } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { getPublicEnv } from '../../lib/env';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type { AuthResponse } from '../../types/generated/api.types';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const language = useUiStore((state) => state.language);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'google_auth_failed' ? t('auth.googleFailed') : null,
  );
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const { apiBaseUrl } = getPublicEnv();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const body = isRegister
        ? { name, email, password, language, timezone }
        : { email, password };

      const auth = await apiRequest<AuthResponse>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setSession(auth);
      navigate('/today', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = (): void => {
    window.location.assign(`${apiBaseUrl}/auth/google`);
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
            {isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {isRegister ? t('auth.registerSubtitle') : t('auth.loginSubtitle')}
          </p>
        </div>

        <Card className="surface-glass shadow-[var(--shadow-md)]">
          <CardContent className="space-y-4 p-6">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleGoogleSignIn}
              className="w-full"
            >
              <GoogleIcon />
              <span>{t('auth.continueWithGoogle')}</span>
            </Button>

            <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
              <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
              <span className="uppercase">{t('auth.orDivider')}</span>
              <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {isRegister && (
                <FormField id="auth-name" label={t('auth.name')}>
                  <Input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    placeholder={t('auth.namePlaceholder')}
                    leadingIcon={<User className="h-4 w-4" />}
                    onChange={(e) => setName(e.target.value)}
                  />
                </FormField>
              )}

              <FormField id="auth-email" label={t('auth.email')}>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  placeholder={t('auth.emailPlaceholder')}
                  leadingIcon={<Mail className="h-4 w-4" />}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormField>

              <FormField id="auth-password" label={t('auth.password')}>
                <div className="relative flex items-center">
                  <Input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 8 : 1}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={password}
                    placeholder={isRegister ? t('auth.passwordPlaceholder') : undefined}
                    leadingIcon={<Lock className="h-4 w-4" />}
                    className="pe-10"
                    onChange={(e) => setPassword(e.target.value)}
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

              {!isRegister && (
                <div className="flex justify-end -mt-2">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    {t('auth.forgotPasswordLink')}
                  </Link>
                </div>
              )}

              {error && <Alert variant="danger">{error}</Alert>}

              <Button type="submit" size="lg" loading={submitting} className="w-full">
                {submitting
                  ? t('auth.submitting')
                  : isRegister
                    ? t('auth.createAccount')
                    : t('auth.signIn')}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-[var(--muted)]">
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-medium text-[var(--accent)] hover:underline"
          >
            {isRegister ? t('auth.switchToLogin') : t('auth.switchToRegister')}
          </Link>
        </p>
      </div>
    </div>
  );
}
