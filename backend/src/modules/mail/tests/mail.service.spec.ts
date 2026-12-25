import type { MailProvider, SendMailInput } from '../interfaces/mail-provider.interface';
import { MailService } from '../mail.service';

class MockMailProvider implements MailProvider {
  public readonly name = 'mock';
  public sent: SendMailInput[] = [];

  public isConfigured(): boolean {
    return true;
  }

  public async sendMail(input: SendMailInput): Promise<void> {
    this.sent.push(input);
  }
}

describe('MailService', () => {
  it('builds and sends a bilingual password reset email', async () => {
    const provider = new MockMailProvider();
    const service = new MailService(provider);

    await service.sendPasswordResetEmail({
      to: 'user@example.com',
      name: 'Yousef',
      resetUrl: 'https://nazem.vercel.app/reset-password?token=abc',
      expiresInMinutes: 30,
    });

    expect(provider.sent).toHaveLength(1);
    expect(provider.sent[0].to).toBe('user@example.com');
    expect(provider.sent[0].text).toContain('https://nazem.vercel.app/reset-password?token=abc');
    expect(provider.sent[0].html).toContain('نظم');
  });
});
