import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo, FormField, ThemeLangControls } from '../../components/shared';
import { Alert, Button, Card, CardContent } from '../../components/ui';
import { Input } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type { AuthResponse } from '../../types/generated/api.types';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const language = useUiStore((state) => state.language);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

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
          <CardContent className="p-6">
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
