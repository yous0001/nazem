import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Lock, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader } from '../../components/shared';
import {
  Alert,
  Badge,
  type BadgeVariant,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  Skeleton,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import type {
  AdminStatsResponse,
  AdminUserResponse,
  UserRole,
} from '../../types/generated/api.types';

const ROLE_BADGE: Record<UserRole, BadgeVariant> = {
  USER: 'neutral',
  ADMIN: 'info',
  SUPERADMIN: 'accent',
};

export function AdminPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
  const isSuperAdmin = user?.role === 'SUPERADMIN';

  const statsQuery = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => apiRequest<AdminStatsResponse>('/admin/stats', { accessToken }),
    enabled: Boolean(accessToken && isAdmin),
  });

  const usersQuery = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => apiRequest<AdminUserResponse[]>('/admin/users', { accessToken }),
    enabled: Boolean(accessToken && isAdmin),
  });

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
  };

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      apiRequest<AdminUserResponse>(`/admin/users/${id}/role`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ role }),
      }),
    onSuccess: () => {
      setErrorMessage(null);
      invalidate();
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update role.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest<AdminUserResponse>(`/admin/users/${id}/status`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      setErrorMessage(null);
      invalidate();
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update account status.');
    },
  });

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('nav.admin')} description="Platform administration & user management." />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title="Sign in required"
          description="Sign in with an Admin or Superadmin account to access this console."
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('nav.admin')} />
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6" />}
          title="Access denied"
          description="This area is restricted to Admin and Superadmin accounts."
          action={
            <Link to="/today">
              <Button variant="secondary">Return to workspace</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const stats = statsQuery.data;
  const users = usersQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.admin')}
        description="Manage platform users, access roles, and system health."
        badge={
          <Badge variant={ROLE_BADGE[user.role]}>
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {user.role}
          </Badge>
        }
      />

      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total users', value: stats?.totalUsers ?? '—', icon: Users },
          { label: 'Active users', value: stats?.activeUsers ?? '—', icon: CheckCircle2 },
          { label: 'Total tasks', value: stats?.totalTasks ?? '—', icon: ShieldCheck },
          { label: 'Completed tasks', value: stats?.completedTasks ?? '—', icon: CheckCircle2 },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>{label}</span>
                <Icon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] tabular-nums">
                {statsQuery.isLoading ? '…' : value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            {isSuperAdmin
              ? 'Superadmins can promote/demote roles and activate or deactivate accounts.'
              : 'Admins can activate or deactivate standard user accounts. Role changes require Superadmin.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {usersQuery.isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-start text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
                    <th className="py-2.5 pe-4 text-start font-medium">User</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Role</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Status</th>
                    <th className="py-2.5 text-end font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {users.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--surface-subtle)]/50">
                      <td className="py-3 pe-4">
                        <p className="font-medium text-[var(--text)]">{row.name}</p>
                        <p className="text-xs text-[var(--muted)]">{row.email}</p>
                      </td>
                      <td className="py-3 pe-4">
                        {isSuperAdmin && row.id !== user.id ? (
                          <div className="w-36">
                            <Select
                              value={row.role}
                              aria-label={`Role for ${row.email}`}
                              onChange={(e) =>
                                roleMutation.mutate({
                                  id: row.id,
                                  role: e.target.value as UserRole,
                                })
                              }
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="SUPERADMIN">SUPERADMIN</option>
                            </Select>
                          </div>
                        ) : (
                          <Badge variant={ROLE_BADGE[row.role]}>{row.role}</Badge>
                        )}
                      </td>
                      <td className="py-3 pe-4">
                        <Badge variant={row.isActive ? 'success' : 'danger'}>
                          {row.isActive ? 'Active' : 'Disabled'}
                        </Badge>
                      </td>
                      <td className="py-3 text-end">
                        {row.id !== user.id &&
                          (isSuperAdmin || row.role !== 'SUPERADMIN') && (
                            <Button
                              size="sm"
                              variant={row.isActive ? 'danger' : 'secondary'}
                              loading={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({
                                  id: row.id,
                                  isActive: !row.isActive,
                                })
                              }
                            >
                              {row.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
