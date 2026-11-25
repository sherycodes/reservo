import { AllExceptionsFilter, LoggerModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { z } from 'zod';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/auth/.env',
      validationSchema: z.object({
        MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
        JWT_SECRET: z
          .string()
          .min(32, 'JWT_SECRET requires at least 32 characters'),
        JWT_SECONDS: z.coerce.number<number>().min(1).default(3600),
        PORT: z.coerce.number<number>().min(1).max(65535).default(3001),
      }),
    }),
    LoggerModule,
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AuthModule {}
