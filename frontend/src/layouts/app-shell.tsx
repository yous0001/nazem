import {
  BarChart3,
  Bell,
  Calendar,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react';
import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BrandLogo, ThemeLangControls } from '../components/shared';
import { Button } from '../components/ui';
import { cn } from '../lib/cn';
import { useAuthStore } from '../stores/auth.store';
import { useUiStore } from '../stores/ui.store';

const WORKSPACE_NAV = [
  { to: '/today', key: 'nav.today', Icon: CalendarDays },
  { to: '/notifications', key: 'nav.notifications', Icon: Bell },
  { to: '/tasks', key: 'nav.tasks', Icon: CheckSquare },
  { to: '/categories', key: 'nav.categories', Icon: FolderKanban },
  { to: '/calendar', key: 'nav.calendar', Icon: Calendar },
  { to: '/focus', key: 'nav.focus', Icon: Timer },
  { to: '/analytics', key: 'nav.analytics', Icon: BarChart3 },
] as const;

const SYSTEM_NAV = [{ to: '/settings', key: 'nav.settings', Icon: Settings }] as const;

export function AppShell() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
  const closeMobile = (): void => setMobileOpen(false);

  const renderNavLink = (
    to: string,
    key: string,
    Icon: typeof CalendarDays,
    isCollapsed: boolean,
  ): ReactElement => (
    <NavLink
      key={to}
      to={to}
      title={isCollapsed ? t(key) : undefined}
      onClick={closeMobile}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center rounded-xl py-2 text-sm font-medium transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
          isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3',
          isActive
            ? 'bg-[var(--accent-soft)] text-[var(--accent)] shadow-[inset_0_0_0_1px_var(--accent-soft)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !isCollapsed && (
            <span
              aria-hidden="true"
              className="btn-accent-gradient absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full"
            />
          )}
          <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">{t(key)}</span>}
        </>
      )}
    </NavLink>
  );

  const renderSidebarContent = (isCollapsed: boolean, isMobile = false): ReactElement => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'mb-6 flex items-center',
          isCollapsed ? 'flex-col gap-3' : 'justify-between gap-2 px-1',
        )}
      >
        <Link to="/today" onClick={closeMobile} title={isCollapsed ? t('appName') : undefined}>
          <BrandLogo size="md" showTagline={!isCollapsed} iconOnly={isCollapsed} />
        </Link>

        {isMobile ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('nav.closeMenu')}
            onClick={closeMobile}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            aria-label={isCollapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            title={isCollapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            onClick={toggleSidebar}
            className="h-8 w-8 text-[var(--muted)] hover:text-[var(--text)]"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            )}
          </Button>
        )}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden">
        <div>
          {!isCollapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-widest text-[var(--muted)] uppercase">
              {t('nav.workspace')}
            </p>
          )}
          <nav className="space-y-1" aria-label={t('nav.workspace')}>
            {WORKSPACE_NAV.map(({ to, key, Icon }) => renderNavLink(to, key, Icon, isCollapsed))}
          </nav>
        </div>

        <div className={cn(isCollapsed && 'border-t border-[var(--border)] pt-3')}>
          {!isCollapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-widest text-[var(--muted)] uppercase">
              {t('nav.system')}
            </p>
          )}
          <nav className="space-y-1" aria-label={t('nav.system')}>
            {SYSTEM_NAV.map(({ to, key, Icon }) => renderNavLink(to, key, Icon, isCollapsed))}
            {isAdmin && renderNavLink('/admin', 'nav.admin', ShieldCheck, isCollapsed)}
          </nav>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-[var(--border)] pt-4">
        {user ? (
          <div
            className={cn(
              'flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2 transition-colors hover:border-[var(--accent)]/40',
              isCollapsed ? 'justify-center' : 'gap-2.5',
            )}
            title={isCollapsed ? `${user.name} (${user.email})` : undefined}
          >
            <Link
              to="/profile"
              onClick={closeMobile}
              className={cn(
                'flex min-w-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-lg',
                !isCollapsed && 'flex-1',
              )}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-8 w-8 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="btn-accent-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white uppercase">
                  {user.name.slice(0, 1)}
                </div>
              )}
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[var(--text)]">{user.name}</p>
                  <p className="truncate text-[11px] text-[var(--muted)]">{user.email}</p>
                </div>
              )}
            </Link>
            {!isCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('auth.signOut')}
                onClick={() => void logout()}
                className="h-7 w-7 shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ) : (
          <Link to="/login" onClick={closeMobile} className="block" title={t('auth.signIn')}>
            <Button
              variant="secondary"
              size={isCollapsed ? 'icon' : 'sm'}
              className={cn(isCollapsed ? 'mx-auto h-9 w-9' : 'w-full')}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {!isCollapsed && <span>{t('auth.signIn')}</span>}
            </Button>
          </Link>
        )}

        {!isCollapsed && <ThemeLangControls />}
      </div>
    </div>
  );

  return (
    <div className="bg-aurora flex min-h-screen flex-col md:flex-row">
      {/* Mobile top bar */}
      <header className="surface-glass sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5 md:hidden">
        <Link to="/today">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeLangControls compact />
          <Button
            variant="outline"
            size="icon"
            aria-label={t('nav.openMenu')}
            onClick={() => setMobileOpen(true)}
            className="h-8 w-8"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            aria-hidden="true"
            onClick={closeMobile}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <aside className="relative z-50 h-full w-72 border-e border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Extendable desktop sidebar */}
      <aside
        className={cn(
          'surface-glass sticky top-0 hidden h-screen shrink-0 border-e border-[var(--border)] transition-[width,padding] duration-200 ease-out md:block',
          collapsed ? 'w-[72px] px-2.5 py-4' : 'w-64 p-4',
        )}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto w-full max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
