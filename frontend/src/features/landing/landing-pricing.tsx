import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardContent } from '../../components/ui';

const PLANS = [
  { key: 'free', price: '$0', highlighted: false, features: ['f1', 'f2', 'f3', 'f4'] },
  { key: 'pro', price: '$6', highlighted: true, features: ['f1', 'f2', 'f3', 'f4'] },
  { key: 'team', price: '$14', highlighted: false, features: ['f1', 'f2', 'f3', 'f4'] },
] as const;

export function LandingPricing() {
  const { t } = useTranslation();

  return (
    <section id="pricing" className="scroll-mt-20 border-t border-[var(--border)] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t('landing.pricingTitle')}
          </h2>
          <p className="mt-3 text-base text-[var(--muted)]">{t('landing.pricingSubtitle')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map(({ key, price, highlighted, features }) => (
            <Card
              key={key}
              className={
                highlighted
                  ? 'surface-glass border-[var(--accent)]/60 shadow-[0_18px_50px_-20px_rgba(124,58,237,0.45)]'
                  : 'surface-glass'
              }
            >
              <CardContent className="flex h-full flex-col gap-5 p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--text)]">
                      {t(`landing.plan.${key}.name`)}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {t(`landing.plan.${key}.desc`)}
                    </p>
                  </div>
                  {highlighted && <Badge variant="accent">{t('landing.popularBadge')}</Badge>}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-[var(--text)] tabular-nums">
                    {price}
                  </span>
                  <span className="text-xs text-[var(--muted)]">{t('landing.perMonth')}</span>
                </div>

                <ul className="flex-1 space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span>{t(`landing.plan.${key}.${f}`)}</span>
                    </li>
                  ))}
                </ul>

                <Link to="/register" className="block">
                  <Button variant={highlighted ? 'primary' : 'outline'} className="w-full">
                    {t(`landing.plan.${key}.cta`)}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
