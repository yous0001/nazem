import { ArrowRight, CalendarDays, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/shared';
import { Badge, Button } from '../components/ui';

interface PlaceholderPageProps {
  titleKey: string;
}

export function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslation();
  const { date } = useParams();
  const title = `${t(titleKey)}${date ? ` — ${date}` : ''}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        badge={
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {t('comingSoonBadge')}
          </Badge>
        }
      />

      <EmptyState
        icon={<CalendarDays className="h-6 w-6" />}
        title={title}
        description={t('phaseNotice')}
        action={
          <Link to="/tasks">
            <Button variant="primary">
              <span>{t('goToTasks')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          </Link>
        }
      />
    </div>
  );
}
