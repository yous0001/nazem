/**
 * This file is the designated target for OpenAPI-generated TypeScript contracts.
 * Do not manually edit generated output once code generation is enabled.
 * Run `pnpm --dir backend openapi:export` to refresh backend/openapi.json.
 */

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  database: 'connected' | 'disconnected' | 'unconfigured';
}

export type UserRole = 'USER' | 'ADMIN' | 'SUPERADMIN';

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface AdminUserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface AdminStatsResponse {
  totalUsers: number;
  activeUsers: number;
  totalTasks: number;
  completedTasks: number;
  roles: Record<UserRole, number>;
}

export interface AuthResponse {
  accessToken: string;
  user: UserResponse;
}

export type ThemePreference = 'LIGHT' | 'DARK' | 'SYSTEM';
export type TimeFormat = 'H12' | 'H24';
export type TimelineDensity = 'COMPACT' | 'COMFORTABLE';

export interface DayScheduleOverride {
  wakeUpTime: string;
  bedtime: string;
}

export type DailyScheduleMap = Partial<
  Record<'0' | '1' | '2' | '3' | '4' | '5' | '6', DayScheduleOverride>
>;

export interface PreferencesResponse {
  language: string;
  timezone: string;
  theme: ThemePreference;
  accentColor: string;
  accentTheme: string;
  dailySchedule: DailyScheduleMap | null;
  timeFormat: TimeFormat;
  firstDayOfWeek: number;
  wakeUpTime: string;
  bedtime: string;
  defaultTaskDurationMinutes: number;
  timelineSnapMinutes: number;
  timelineDensity: TimelineDensity;
  focusDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  notificationsEnabled: boolean;
  reminderMinutesBefore: number;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

export type UpdatePreferencesRequest = Partial<PreferencesResponse>;

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type DeadlineKind = 'DATE' | 'DATETIME';

export interface SpaceResponse {
  id: string;
  name: string;
  color: string | null;
  icon: string | null;
  isDefault: boolean;
  archivedAt: string | null;
}

export interface CategoryResponse {
  id: string;
  spaceId: string;
  name: string;
  color: string | null;
  icon: string | null;
}

export interface TagResponse {
  id: string;
  name: string;
  color: string | null;
}

export interface ChecklistItemResponse {
  id: string;
  title: string;
  isCompleted: boolean;
  position: number;
  completedAt: string | null;
}

export interface TaskResponse {
  id: string;
  spaceId: string;
  projectId: string | null;
  categoryId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedDurationMinutes: number | null;
  deadlineKind: DeadlineKind | null;
  deadlineDate: string | null;
  dueAt: string | null;
  color: string | null;
  iconType: string | null;
  iconValue: string | null;
  completedAt: string | null;
  archivedAt: string | null;
  progressPercent?: number;
  version: number;
  tags: TagResponse[];
  checklistItems: ChecklistItemResponse[];
  notesCount?: number;
  openNotesCount?: number;
  scheduledBlock?: {
    kind: TimeBlockKind;
    startAt: string | null;
    endAt: string | null;
    localDate: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  spaceId?: string;
  categoryId?: string;
  title: string;
  priority?: TaskPriority;
  estimatedDurationMinutes?: number;
  deadlineDate?: string;
  color?: string;
  iconType?: string;
  iconValue?: string;
  showInTasks?: boolean;
}

export interface DuplicateTimeBlockRequest {
  kind?: TimeBlockKind;
  startAt?: string;
  endAt?: string;
  localDate?: string;
  cloneTask?: boolean;
}

export interface DuplicateDayRequest {
  sourceDate: string;
  sourceStartAt: string;
  sourceEndAt: string;
  targetDates: string[];
  blockIds?: string[];
  cloneTask?: boolean;
  skipExisting?: boolean;
  onConflict?: 'skip' | 'replace';
  timezone?: string;
}

export interface DuplicateDayResponse {
  createdCount: number;
  skippedCount: number;
  replacedCount?: number;
  targetDatesCount: number;
}

export interface TaskNoteResponse {
  id: string;
  taskId: string;
  content: string;
  isResolved: boolean;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskNoteRequest {
  content: string;
}

export interface UpdateTaskNoteRequest {
  content?: string;
  isResolved?: boolean;
}

export interface CleanupOldTasksRequest {
  olderThanDays: number;
  onlyCompleted?: boolean;
  dryRun?: boolean;
}

export interface CleanupOldTasksResponse {
  deletedCount: number;
  cutoffDate: string;
  dryRun: boolean;
}

export interface UpdateTaskRequest {
  version: number;
  title?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  categoryId?: string | null;
  color?: string;
  iconType?: string | null;
  iconValue?: string | null;
  showInTasks?: boolean;
  progressPercent?: number;
}

export type TimeBlockKind = 'TIMED' | 'ALL_DAY';

export interface TimeBlockTaskSummary {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId: string | null;
  color: string | null;
  iconType: string | null;
  iconValue: string | null;
  progressPercent?: number;
  version: number;
}

export interface TimeBlockResponse {
  id: string;
  taskId: string;
  kind: TimeBlockKind;
  startAt: string | null;
  endAt: string | null;
  localDate: string | null;
  timezone: string;
  version: number;
  hasOverlap: boolean;
  task: TimeBlockTaskSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTimeBlockRequest {
  taskId: string;
  kind: TimeBlockKind;
  startAt?: string;
  endAt?: string;
  localDate?: string;
  timezone: string;
}

export interface UpdateTimeBlockRequest {
  version: number;
  kind?: TimeBlockKind;
  startAt?: string | null;
  endAt?: string | null;
  localDate?: string | null;
  timezone?: string;
}

export type FocusSessionStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

export interface FocusSessionTask {
  id: string;
  title: string;
  color: string | null;
  iconValue: string | null;
}

export interface FocusSessionResponse {
  id: string;
  taskId: string | null;
  durationMinutes: number;
  elapsedSeconds: number;
  status: FocusSessionStatus;
  startedAt: string;
  pausedAt: string | null;
  completedAt: string | null;
  task: FocusSessionTask | null;
}
