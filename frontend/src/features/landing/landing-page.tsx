import {
  ArrowRight,
  CalendarClock,
  Globe,
  GripVertical,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo, ThemeLangControls } from '../../components/shared';
import { Badge, Button, Card, CardContent } from '../../components/ui';
import { useAuthStore } from '../../stores/auth.store';
import { LandingTimelinePreview } from './landing-preview';
import { LandingPricing } from './landing-pricing';

const FEATURES = [
  { key: 'timeline', Icon: CalendarClock, color: '#7c3aed' },
  { key: 'drag', Icon: GripVertical, color: '#6366f1' },
  { key: 'icons', Icon: Palette, color: '#ec4899' },
  { key: 'pwa', Icon: Smartphone, color: '#06b6d4' },
  { key: 'bilingual', Icon: Globe, color: '#22c55e' },
  { key: 'security', Icon: ShieldCheck, color: '#f59e0b' },
] as const;

const STEPS = ['step1', 'step2', 'step3'] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="bg-aurora min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Sticky Glass Navbar */}
      <header className="surface-glass sticky top-0 z-40 border-b border-[var(--border)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo size="sm" />
          </Link>

          <nav
            className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex"
            aria-label="Primary"
          >
            <a href="#features" className="transition-colors hover:text-[var(--text)]">
              {t('landing.navFeatures')}
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[var(--text)]">
              {t('landing.navHow')}
            </a>
            <a href="#pricing" className="transition-colors hover:text-[var(--text)]">
              {t('landing.navPricing')}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeLangControls compact />
            {user ? (
              <Link to="/today">
                <Button size="sm">
                  <span>{t('landing.openApp')}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:inline-flex">
                  <Button variant="ghost" size="sm">
                    {t('auth.signIn')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    <span>{t('landing.getStarted')}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div className="space-y-6 text-center lg:text-start">
              <div className="flex justify-center lg:justify-start">
                <Badge variant="accent" className="gap-1.5 px-3 py-1 text-xs">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('landing.heroBadge')}
                </Badge>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl lg:leading-[1.1]">
                {t('landing.heroTitleLead')}{' '}
                <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] bg-clip-text text-transparent">
                  {t('landing.heroTitleAccent')}
                </span>
              </h1>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg lg:mx-0">
                {t('landing.heroSubtitle')}
              </p>

              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link to={user ? '/today' : '/register'} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto">
                    <span>{user ? t('landing.openApp') : t('landing.startFree')}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                </Link>
                <a href="#how-it-works" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    {t('landing.seeHow')}
                  </Button>
                </a>
              </div>

              <p className="text-xs font-medium text-[var(--muted)]">{t('landing.trustLine')}</p>
            </div>

            <LandingTimelinePreview />
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="scroll-mt-20 border-t border-[var(--border)] py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <Badge variant="neutral" className="mb-3">
                {t('landing.featuresBadge')}
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {t('landing.featuresTitle')}
              </h2>
              <p className="mt-3 text-base text-[var(--muted)]">{t('landing.featuresSubtitle')}</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ key, Icon, color }) => (
                <Card
                  key={key}
                  className="surface-glass transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
                >
                  <CardContent className="space-y-3 p-6">
                    <div
                      style={{ backgroundColor: `${color}20`, color }}
                      className="flex h-11 w-11 items-center justify-center rounded-2xl"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      {t(`landing.feature.${key}.title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">
                      {t(`landing.feature.${key}.desc`)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-[var(--border)] py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {t('landing.howTitle')}
              </h2>
              <p className="mt-3 text-base text-[var(--muted)]">{t('landing.howSubtitle')}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <Card key={step} className="relative overflow-hidden">
                  <CardContent className="space-y-3 p-6">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)] tabular-nums">
                      0{index + 1}
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      {t(`landing.how.${step}.title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">
                      {t(`landing.how.${step}.desc`)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <LandingPricing />

        {/* Final CTA */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <Card className="surface-glass border-[var(--accent)]/40 text-center shadow-[0_24px_60px_-24px_rgba(124,58,237,0.5)]">
              <CardContent className="space-y-5 px-6 py-12 sm:px-12">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {t('landing.ctaTitle')}
                </h2>
                <p className="mx-auto max-w-xl text-base text-[var(--text-secondary)]">
                  {t('landing.ctaSubtitle')}
                </p>
                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                  <Link to={user ? '/today' : '/register'}>
                    <Button size="lg">
                      <span>{user ? t('landing.openApp') : t('landing.startFree')}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link to="/today">
                    <Button variant="outline" size="lg">
                      {t('landing.tryTimeline')}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--muted)] sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/today" className="hover:text-[var(--text)]">
              {t('nav.today')}
            </Link>
            <Link to="/tasks" className="hover:text-[var(--text)]">
              {t('nav.tasks')}
            </Link>
            <Link to="/login" className="hover:text-[var(--text)]">
              {t('auth.signIn')}
            </Link>
          </div>
          <p>© 2026 {t('appName')}</p>
        </div>
      </footer>
    </div>
  );
}
