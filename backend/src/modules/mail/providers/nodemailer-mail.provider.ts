import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import type { MailProvider, SendMailInput } from '../interfaces/mail-provider.interface';
import type { MailModuleOptions } from '../mail.options';

@Injectable()
export class NodemailerMailProvider implements MailProvider {
  public readonly name = 'nodemailer';
  private transporter: Transporter | null = null;

  constructor(private readonly options: MailModuleOptions) {}

  public isConfigured(): boolean {
    return Boolean(this.options.user && this.options.pass && (this.options.service || this.options.host));
  }

  public async sendMail(input: SendMailInput): Promise<void> {
    const transporter = this.getTransporter();
    await transporter.sendMail({
      from: this.options.from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  }

  private getTransporter(): Transporter {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Email service is not configured. Set MAIL_SERVICE (or MAIL_HOST), MAIL_USER, and MAIL_PASS.',
      );
    }

    if (!this.transporter) {
      this.transporter = nodemailer.createTransport(
        this.options.service
          ? {
              service: this.options.service,
              auth: {
                user: this.options.user,
                pass: this.options.pass,
              },
            }
          : {
              host: this.options.host,
              port: this.options.port ?? 587,
              secure: (this.options.port ?? 587) === 465,
              auth: {
                user: this.options.user,
                pass: this.options.pass,
              },
            },
      );
    }

    return this.transporter;
  }
}
