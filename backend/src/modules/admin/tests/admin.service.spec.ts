import { ForbiddenException } from '@nestjs/common';
import { AdminRepository } from '../repositories/admin.repository';
import { AdminService } from '../services/admin.service';

describe('AdminService', () => {
  const createService = (): {
    service: AdminService;
    repository: jest.Mocked<AdminRepository>;
  } => {
    const repository = {
      listUsers: jest.fn(),
      findUserSummary: jest.fn(),
      updateUserRole: jest.fn(),
      updateUserStatus: jest.fn(),
      getStats: jest.fn(),
    } as unknown as jest.Mocked<AdminRepository>;
    return { service: new AdminService(repository), repository };
  };

  it('prevents ADMIN from changing user roles', async () => {
    const { service } = createService();
    await expect(
      service.updateUserRole(
        { id: 'admin-1', email: 'a@example.com', role: 'ADMIN', sessionId: 's1' },
        'user-1',
        'ADMIN',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('prevents ADMIN from deactivating a SUPERADMIN', async () => {
    const { service, repository } = createService();
    repository.findUserSummary.mockResolvedValue({
      id: 'super-1',
      email: 's@example.com',
      name: 'Super',
      role: 'SUPERADMIN',
      isActive: true,
      createdAt: new Date(),
    });

    await expect(
      service.updateUserStatus(
        { id: 'admin-1', email: 'a@example.com', role: 'ADMIN', sessionId: 's1' },
        'super-1',
        false,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('prevents SUPERADMIN from demoting themselves', async () => {
    const { service } = createService();
    await expect(
      service.updateUserRole(
        { id: 'super-1', email: 's@example.com', role: 'SUPERADMIN', sessionId: 's1' },
        'super-1',
        'USER',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
