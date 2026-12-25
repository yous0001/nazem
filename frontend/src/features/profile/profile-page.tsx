import { Camera, CheckCircle2, Mail, Shield, User as UserIcon } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FormField, PageHeader } from '../../components/shared';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '../../components/ui';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import type { UserResponse } from '../../types/generated/api.types';

interface ProfileResponse extends UserResponse {
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export function ProfilePage() {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const updateUser = useAuthStore((state) => state.updateUser);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(user?.name ?? '');
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    let active = true;
    apiRequest<ProfileResponse>('/users/me', { accessToken })
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setName(data.name);
      })
      .catch(() => {
        // Fallback to session user if profile fetch fails transiently.
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  if (!user || !accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('profile.title')} description={t('profile.description')} />
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-6">
            <p className="text-sm text-[var(--muted)]">{t('profile.signInPrompt')}</p>
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName = profile?.name ?? user.name;
  const displayEmail = profile?.email ?? user.email;
  const displayAvatar = profile?.avatarUrl ?? user.avatarUrl;
  const memberSince = profile?.createdAt
    ? new Intl.DateTimeFormat(i18n.language === 'ar' ? 'ar' : 'en', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(profile.createdAt))
    : null;

  const applyProfileUpdate = (updated: ProfileResponse): void => {
    setProfile(updated);
    setName(updated.name);
    updateUser({
      ...user,
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      isActive: updated.isActive,
      avatarUrl: updated.avatarUrl,
      createdAt: updated.createdAt,
    });
  };

  const handleSaveName = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    setSavedMessage(null);
    setErrorMessage(null);
    try {
      const updated = await apiRequest<ProfileResponse>('/users/me', {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ name: trimmed }),
      });
      applyProfileUpdate(updated);
      setSavedMessage(t('profile.saved'));
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : t('profile.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelected = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage(t('profile.invalidImageType'));
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMessage(t('profile.imageTooLarge'));
      return;
    }
    setUploading(true);
    setSavedMessage(null);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const updated = await apiRequest<ProfileResponse>('/users/me/avatar', {
        method: 'POST',
        accessToken,
        body: formData,
      });
      applyProfileUpdate(updated);
      setSavedMessage(t('profile.avatarUpdated'));
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : t('profile.avatarUploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('profile.title')} description={t('profile.description')} />

      {savedMessage && (
        <Alert variant="success">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {savedMessage}
          </span>
        </Alert>
      )}
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{t('profile.photoTitle')}</CardTitle>
            <CardDescription>{t('profile.photoDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <div className="relative">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="h-28 w-28 rounded-2xl border border-[var(--border)] object-cover shadow-[var(--shadow-sm)]"
                />
              ) : (
                <div className="btn-accent-gradient flex h-28 w-28 items-center justify-center rounded-2xl text-4xl font-bold text-white uppercase shadow-[var(--shadow-sm)]">
                  {displayName.slice(0, 1)}
                </div>
              )}
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                aria-label={t('profile.changePhoto')}
                className="btn-accent-gradient absolute -end-2 -bottom-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[var(--surface)] text-white shadow-[var(--shadow-sm)] transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                onChange={(event) => void handleAvatarSelected(event)}
                className="hidden"
              />
            </div>

            <div className="space-y-1">
              <p className="text-base font-semibold text-[var(--text)]">{displayName}</p>
              <p className="text-xs text-[var(--muted)]">{displayEmail}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="accent">
                <Shield className="me-1 h-3 w-3" aria-hidden="true" />
                {user.role}
              </Badge>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{uploading ? t('profile.uploadingPhoto') : t('profile.changePhoto')}</span>
            </Button>

            {memberSince && (
              <p className="text-xs text-[var(--muted)]">
                {t('profile.memberSince', { date: memberSince })}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('profile.detailsTitle')}</CardTitle>
            <CardDescription>{t('profile.detailsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(event) => void handleSaveName(event)} className="space-y-5">
              <FormField id="profile-name" label={t('auth.name')}>
                <div className="relative">
                  <UserIcon
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t('auth.namePlaceholder')}
                    maxLength={120}
                    required
                    className="ps-9"
                  />
                </div>
              </FormField>

              <FormField
                id="profile-email"
                label={t('auth.email')}
                helperText={t('profile.emailReadOnly')}
              >
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="profile-email"
                    value={displayEmail}
                    disabled
                    readOnly
                    className="ps-9 opacity-75"
                  />
                </div>
              </FormField>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving || name.trim().length === 0}>
                  {saving ? t('profile.saving') : t('profile.save')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
