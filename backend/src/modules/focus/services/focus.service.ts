import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { FocusSessionResponseDto, StartFocusSessionDto } from '../dto/focus.dto';
import { FOCUS_MODULE_OPTIONS, type FocusModuleOptions } from '../focus.options';
import { FocusRepository, type FocusSessionWithTask } from '../repositories/focus.repository';

function toResponse(session: FocusSessionWithTask): FocusSessionResponseDto {
  return {
    id: session.id,
    taskId: session.taskId,
    durationMinutes: session.durationMinutes,
    elapsedSeconds: session.elapsedSeconds,
    status: session.status,
    startedAt: session.startedAt.toISOString(),
    pausedAt: session.pausedAt ? session.pausedAt.toISOString() : null,
    completedAt: session.completedAt ? session.completedAt.toISOString() : null,
    task: session.task,
  };
}

@Injectable()
export class FocusService {
  constructor(
    private readonly repository: FocusRepository,
    @Inject(FOCUS_MODULE_OPTIONS) private readonly options: FocusModuleOptions,
  ) {}

  public async getActive(userId: string): Promise<FocusSessionResponseDto | null> {
    const session = await this.repository.findActiveSession(userId);
    return session ? toResponse(session) : null;
  }

  public async listHistory(userId: string): Promise<FocusSessionResponseDto[]> {
    const items = await this.repository.listHistory(userId, this.options.historyLimit);
    return items.map(toResponse);
  }

  public async start(userId: string, dto: StartFocusSessionDto): Promise<FocusSessionResponseDto> {
    if (dto.taskId) {
      const task = await this.repository.findOwnedTask(userId, dto.taskId);
      if (!task) {
        throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
      }
    }

    const duration = Math.max(
      1,
      Math.min(this.options.maxDurationMinutes, dto.durationMinutes || this.options.defaultDurationMinutes),
    );
    const created = await this.repository.createExclusiveSession({
      userId,
      taskId: dto.taskId ?? null,
      durationMinutes: duration,
    });
    return toResponse(created);
  }

  public async pause(
    userId: string,
    sessionId: string,
    elapsedSeconds?: number,
  ): Promise<FocusSessionResponseDto> {
    const session = await this.requireOwned(userId, sessionId);
    const updated = await this.repository.updateSession(session.id, {
      status: 'PAUSED',
      pausedAt: new Date(),
      ...(elapsedSeconds !== undefined ? { elapsedSeconds } : {}),
    });
    return toResponse(updated);
  }

  public async resume(userId: string, sessionId: string): Promise<FocusSessionResponseDto> {
    const session = await this.requireOwned(userId, sessionId);
    const updated = await this.repository.updateSession(session.id, {
      status: 'ACTIVE',
      pausedAt: null,
    });
    return toResponse(updated);
  }

  public async complete(
    userId: string,
    sessionId: string,
    elapsedSeconds?: number,
  ): Promise<FocusSessionResponseDto> {
    const session = await this.requireOwned(userId, sessionId);
    const finalElapsed = elapsedSeconds ?? session.durationMinutes * 60;
    const updated = await this.repository.updateSession(session.id, {
      status: 'COMPLETED',
      elapsedSeconds: finalElapsed,
      completedAt: new Date(),
      pausedAt: null,
    });
    return toResponse(updated);
  }

  public async cancel(
    userId: string,
    sessionId: string,
    elapsedSeconds?: number,
  ): Promise<FocusSessionResponseDto> {
    const session = await this.requireOwned(userId, sessionId);
    const updated = await this.repository.updateSession(session.id, {
      status: 'CANCELLED',
      completedAt: new Date(),
      pausedAt: null,
      ...(elapsedSeconds !== undefined ? { elapsedSeconds } : {}),
    });
    return toResponse(updated);
  }

  private async requireOwned(userId: string, sessionId: string): Promise<FocusSessionWithTask> {
    const session = await this.repository.findOwnedById(userId, sessionId);
    if (!session) {
      throw new NotFoundException({
        code: 'FOCUS_SESSION_NOT_FOUND',
        message: 'Focus session not found.',
      });
    }
    return session;
  }
}
