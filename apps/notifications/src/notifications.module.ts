import { LoggerModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { z } from 'zod';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/notifications/.env',
      validationSchema: z.object({
        PORT: z.coerce.number<number>().min(1).max(65535).default(3005),
        GOOGLE_OAUTH_CLIENT_ID: z
          .string()
          .min(1, 'GOOGLE_OAUTH_CLIENT_ID is required'),
        GOOGLE_OAUTH_CLIENT_SECRET: z
          .string()
          .min(1, 'GOOGLE_OAUTH_CLIENT_SECRET is required'),
        GOOGLE_OAUTH_REFRESH_TOKEN: z
          .string()
          .min(1, 'GOOGLE_OAUTH_REFRESH_TOKEN is required'),
        SMTP_USER: z.string().min(1, 'SMTP_USER is required'),
      }),
    }),
    LoggerModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
