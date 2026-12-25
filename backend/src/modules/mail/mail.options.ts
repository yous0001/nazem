import type { ConfigService } from '@nestjs/config';

export interface MailModuleOptions {
  service?: string;
  host?: string;
  port?: number;
  user?: string;
  pass?: string;
  from: string;
}

export const MAIL_MODULE_OPTIONS = Symbol('MAIL_MODULE_OPTIONS');

export function createMailOptions(configService: ConfigService): MailModuleOptions {
  const user = configService.get<string>('MAIL_USER')?.trim() || undefined;
  const rawPort = configService.get<string>('MAIL_PORT')?.trim();
  const parsedPort = rawPort ? Number(rawPort) : undefined;

  return {
    service: configService.get<string>('MAIL_SERVICE')?.trim() || undefined,
    host: configService.get<string>('MAIL_HOST')?.trim() || undefined,
    port: parsedPort && Number.isFinite(parsedPort) ? parsedPort : undefined,
    user,
    pass: configService.get<string>('MAIL_PASS')?.trim() || undefined,
    from:
      configService.get<string>('MAIL_FROM')?.trim() ||
      (user ? `Nazem <${user}>` : 'Nazem <noreply@nazem.app>'),
  };
}
