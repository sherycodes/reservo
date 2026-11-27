import { AllExceptionsFilter, LoggerModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { z } from 'zod';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { LocalStrategy } from './strategies/local.strategy.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/auth/.env',
      validationSchema: z.object({
        MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
        NODE_ENV: z
          .enum(['development', 'production', 'test'])
          .default('development'),
        JWT_SECRET: z
          .string()
          .min(32, 'JWT_SECRET requires at least 32 characters'),
        JWT_EXPIRATION: z.coerce.number<number>().min(1).default(3600),
        THROTTLE_LIMIT: z.coerce.number<number>().min(1).default(5),
        THROTTLE_TTL: z.coerce.number<number>().min(1).default(900000),
        HTTP_PORT: z.coerce.number<number>().min(1).max(65535).default(3001),
        TCP_PORT: z.coerce.number<number>().min(1).max(65535).default(3002),
      }),
    }),
    LoggerModule,
    UsersModule,
    PassportModule,
    ThrottlerModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            limit: configService.getOrThrow<number>('THROTTLE_LIMIT'),
            ttl: configService.getOrThrow<number>('THROTTLE_TTL'),
          },
        ],
        errorMessage: 'Too many requests. Please try again later.',
      }),
      inject: [ConfigService],
    }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.getOrThrow<number>('JWT_EXPIRATION'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AuthModule {}
