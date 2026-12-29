import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardContent } from '../../components/ui';
import { useAuthStore } from '../../stores/auth.store';

const FREE_FEATURES = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] as const;

export function LandingPricing() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  return (
    <section id="free" className="scroll-mt-20 border-t border-[var(--border)] py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <Badge variant="accent" className="mb-3 gap-1.5 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('landing.freeBadge')}
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t('landing.freeTitle')}
          </h2>
          <p className="mt-3 text-base text-[var(--muted)]">{t('landing.freeSubtitle')}</p>
        </div>

        <Card className="surface-glass border-[var(--accent)]/40 shadow-[var(--shadow-glow)]">
          <CardContent className="space-y-7 p-6 sm:p-10">
            <div className="flex flex-col items-center justify-between gap-4 border-b border-[var(--border)] pb-6 text-center sm:flex-row sm:text-start">
              <div>
                <h3 className="text-xl font-bold text-[var(--text)]">{t('appName')}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {t('landing.freeCardTagline')}
                </p>
              </div>
              <div className="inline-flex items-baseline gap-2 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-2">
                <span className="text-3xl font-bold tracking-tight text-[var(--accent)]">
                  {t('landing.freeLabel')}
                </span>
              </div>
            </div>

            <ul className="grid gap-3 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
              {FREE_FEATURES.map((featureKey) => (
                <li key={featureKey} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{t(`landing.freeFeatures.${featureKey}`)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
              <p className="text-xs font-medium text-[var(--muted)]">{t('landing.freeNote')}</p>
              <Link to={user ? '/today' : '/register'} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  <span>{user ? t('landing.openApp') : t('landing.startFree')}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
