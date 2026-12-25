import { Inject, Injectable } from '@nestjs/common';
import { MAIL_PROVIDER, type MailProvider } from './interfaces/mail-provider.interface';
import { buildPasswordResetEmail } from './templates/password-reset.template';

@Injectable()
export class MailService {
  constructor(@Inject(MAIL_PROVIDER) private readonly mailProvider: MailProvider) {}

  public isConfigured(): boolean {
    return this.mailProvider.isConfigured();
  }

  public async sendPasswordResetEmail(params: {
    to: string;
    name: string;
    resetUrl: string;
    expiresInMinutes: number;
  }): Promise<void> {
    const email = buildPasswordResetEmail({
      name: params.name,
      resetUrl: params.resetUrl,
      expiresInMinutes: params.expiresInMinutes,
    });

    await this.mailProvider.sendMail({
      to: params.to,
      ...email,
    });
  }
}
