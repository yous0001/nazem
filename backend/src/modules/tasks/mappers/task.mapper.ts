import type { Prisma } from '@prisma/client';
import type { TaskResponseDto } from '../dto/task.dto';

export const TASK_INCLUDE = {
  taskTags: {
    include: {
      tag: {
        select: { id: true, name: true, color: true },
      },
    },
  },
  checklistItems: {
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
  },
  notes: {
    select: { id: true, isResolved: true },
  },
  timeBlocks: {
    take: 1,
    orderBy: [{ startAt: 'asc' }, { localDate: 'asc' }],
    select: { kind: true, startAt: true, endAt: true, localDate: true },
  },
} as const satisfies Prisma.TaskInclude;

export type TaskWithRelations = Prisma.TaskGetPayload<{ include: typeof TASK_INCLUDE }>;

export function toTaskResponse(task: TaskWithRelations): TaskResponseDto {
  return {
    id: task.id,
    spaceId: task.spaceId,
    projectId: task.projectId,
    categoryId: task.categoryId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    estimatedDurationMinutes: task.estimatedDurationMinutes,
    deadlineKind: task.deadlineKind,
    deadlineDate: task.deadlineDate ? task.deadlineDate.toISOString().slice(0, 10) : null,
    dueAt: task.dueAt ? task.dueAt.toISOString() : null,
    color: task.color,
    iconType: task.iconType,
    iconValue: task.iconValue,
    showInTasks: task.showInTasks,
    progressPercent: task.progressPercent,
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    archivedAt: task.archivedAt ? task.archivedAt.toISOString() : null,
    version: task.version,
    tags: task.taskTags.map((tt) => ({
      id: tt.tag.id,
      name: tt.tag.name,
      color: tt.tag.color,
    })),
    checklistItems: task.checklistItems.map((item) => ({
      id: item.id,
      title: item.title,
      isCompleted: item.isCompleted,
      position: item.position,
      completedAt: item.completedAt ? item.completedAt.toISOString() : null,
    })),
    notesCount: task.notes.length,
    openNotesCount: task.notes.filter((n) => !n.isResolved).length,
    scheduledBlock: task.timeBlocks[0]
      ? {
          kind: task.timeBlocks[0].kind,
          startAt: task.timeBlocks[0].startAt ? task.timeBlocks[0].startAt.toISOString() : null,
          endAt: task.timeBlocks[0].endAt ? task.timeBlocks[0].endAt.toISOString() : null,
          localDate: task.timeBlocks[0].localDate
            ? task.timeBlocks[0].localDate.toISOString().slice(0, 10)
            : null,
        }
      : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
