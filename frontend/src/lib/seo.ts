import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useUiStore } from '../stores/ui.store';

const SITE_ORIGIN = 'https://nazem.vercel.app';

interface RouteMeta {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

const DEFAULT_META: RouteMeta = {
  titleEn: 'Nazem — نظم | Daily Timeline, Tasks & Focus Planner',
  titleAr: 'نظم — Nazem | الجدول اليومي والمهام والتركيز',
  descriptionEn:
    'Plan your day hour by hour with calm clarity. Bilingual English & Arabic daily timeline, tasks, and focus workspace.',
  descriptionAr:
    'خطط ليومك ساعة بساعة بوضوح وهدوء. جدول زمني يومي وإدارة مهام وتركيز بالعربية والإنجليزية.',
};

const ROUTE_META: Record<string, RouteMeta> = {
  '/today': {
    titleEn: 'Today — Nazem (نظم)',
    titleAr: 'اليوم — نظم',
    descriptionEn: 'Plan your day hour by hour with draggable time blocks and calm focus.',
    descriptionAr: 'خطط ليومك ساعة بساعة مع كتل زمنية قابلة للسحب والتركيز الهادئ.',
  },
  '/inbox': {
    titleEn: 'Inbox — Nazem (نظم)',
    titleAr: 'الوارد — نظم',
    descriptionEn: 'Quickly capture unscheduled ideas and pending tasks in Nazem.',
    descriptionAr: 'التقط الأفكار والمهام غير المجدولة بسرعة في نظم.',
  },
  '/tasks': {
    titleEn: 'Tasks — Nazem (نظم)',
    titleAr: 'المهام — نظم',
    descriptionEn: 'Capture, prioritize, and break down your work with Nazem tasks.',
    descriptionAr: 'دوّن مهامك ورتب أولوياتها وقسّمها إلى خطوات في نظم.',
  },
  '/calendar': {
    titleEn: 'Calendar — Nazem (نظم)',
    titleAr: 'التقويم — نظم',
    descriptionEn: 'Review your upcoming days and weekly schedule in Nazem.',
    descriptionAr: 'استعرض أيامك القادمة وجدولك الأسبوعي في نظم.',
  },
  '/focus': {
    titleEn: 'Focus — Nazem (نظم)',
    titleAr: 'التركيز — نظم',
    descriptionEn: 'Deep focus sessions linked to your daily plan in Nazem.',
    descriptionAr: 'جلسات تركيز عميق مرتبطة بجدولك اليومي في نظم.',
  },
  '/analytics': {
    titleEn: 'Analytics — Nazem (نظم)',
    titleAr: 'التحليلات — نظم',
    descriptionEn: 'Track your daily planning and completion insights in Nazem.',
    descriptionAr: 'تابع إحصائيات التخطيط والإنجاز اليومي في نظم.',
  },
  '/settings': {
    titleEn: 'Settings — Nazem (نظم)',
    titleAr: 'الإعدادات — نظم',
    descriptionEn: 'Customize language, theme, sleep hours, and focus timer.',
    descriptionAr: 'خصص اللغة والمظهر وساعات النوم ومؤقت التركيز.',
  },
  '/profile': {
    titleEn: 'Profile — Nazem (نظم)',
    titleAr: 'الملف الشخصي — نظم',
    descriptionEn: 'Manage your Nazem account details and profile photo.',
    descriptionAr: 'إدارة بيانات حسابك وصورتك الشخصية في نظم.',
  },
  '/login': {
    titleEn: 'Sign in — Nazem (نظم)',
    titleAr: 'تسجيل الدخول — نظم',
    descriptionEn: 'Sign in to access your Nazem workspace.',
    descriptionAr: 'سجل الدخول للوصول إلى مساحة عملك في نظم.',
  },
  '/register': {
    titleEn: 'Create account — Nazem (نظم)',
    titleAr: 'إنشاء حساب — نظم',
    descriptionEn: 'Create your free Nazem account and start organizing your days.',
    descriptionAr: 'أنشئ حسابك المجاني في نظم وابدأ بتنظيم يومك.',
  },
  '/forgot-password': {
    titleEn: 'Forgot password — Nazem (نظم)',
    titleAr: 'نسيت كلمة المرور — نظم',
    descriptionEn: 'Request a secure password reset link for your Nazem account.',
    descriptionAr: 'اطلب رابطاً آمناً لإعادة تعيين كلمة المرور لحسابك في نظم.',
  },
  '/reset-password': {
    titleEn: 'Reset password — Nazem (نظم)',
    titleAr: 'إعادة تعيين كلمة المرور — نظم',
    descriptionEn: 'Set a new password for your Nazem account.',
    descriptionAr: 'اختر كلمة مرور جديدة لحسابك في نظم.',
  },
};

export function useRouteSeo(): void {
  const { pathname } = useLocation();
  const language = useUiStore((state) => state.language);

  useEffect(() => {
    const meta =
      ROUTE_META[pathname] ??
      (pathname.startsWith('/day/') ? ROUTE_META['/today'] : DEFAULT_META);

    const title = language === 'ar' ? meta.titleAr : meta.titleEn;
    const description = language === 'ar' ? meta.descriptionAr : meta.descriptionEn;
    const canonicalUrl = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;

    document.title = title;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', description);

    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) canonicalTag.setAttribute('href', canonicalUrl);
  }, [pathname, language]);
}
