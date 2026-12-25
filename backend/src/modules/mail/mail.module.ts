import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MAIL_PROVIDER } from './interfaces/mail-provider.interface';
import { MAIL_MODULE_OPTIONS, type MailModuleOptions, createMailOptions } from './mail.options';
import { MailService } from './mail.service';
import { NodemailerMailProvider } from './providers/nodemailer-mail.provider';

@Module({
  providers: [
    {
      provide: MAIL_MODULE_OPTIONS,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): MailModuleOptions =>
        createMailOptions(configService),
    },
    {
      provide: MAIL_PROVIDER,
      inject: [MAIL_MODULE_OPTIONS],
      useFactory: (options: MailModuleOptions): NodemailerMailProvider =>
        new NodemailerMailProvider(options),
    },
    MailService,
  ],
  exports: [MailService, MAIL_PROVIDER, MAIL_MODULE_OPTIONS],
})
export class MailModule {}
