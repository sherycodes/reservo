import {
  AllExceptionsFilter,
  AUTH_SERVICE,
  DatabaseModule,
  LoggerModule,
  PAYMENTS_SERVICE,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { z } from 'zod';
import { Reservation, ReservationSchema } from './models/reservation.schema.js';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsRepository } from './reservations.repository.js';
import { ReservationsService } from './reservations.service.js';

@Module({
  imports: [
    DatabaseModule,
    DatabaseModule.forFeature([
      {
        name: Reservation.name,
        schema: ReservationSchema,
      },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/reservations/.env',
      validationSchema: z.object({
        MONGO_URI: z.string().min(1, { message: 'MONGO_URI is required' }),
        HTTP_PORT: z.coerce.number<number>().min(1).max(65535).default(3000),
        AUTH_PORT: z.coerce.number<number>().min(1).max(65535).default(3002),
        AUTH_HOST: z.string().min(1, { message: 'AUTH_HOST is required' }),
        PAYMENTS_HOST: z
          .string()
          .min(1, { message: 'PAYMENTS_HOST is required' }),
        PAYMENTS_PORT: z.coerce
          .number<number>()
          .min(1)
          .max(65535)
          .default(3004),
        PRICE_PER_NIGHT: z.coerce
          .number<number>()
          .min(1, 'PRICE_PER_NIGHT is required'),
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE,
        useFactory: async (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.getOrThrow<string>('AUTH_HOST'),
            port: configService.getOrThrow<number>('AUTH_PORT'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: PAYMENTS_SERVICE,
        useFactory: async (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.getOrThrow<string>('PAYMENTS_HOST'),
            port: configService.getOrThrow<number>('PAYMENTS_PORT'),
          },
        }),
        inject: [ConfigService],
      },
    ]),
    LoggerModule,
  ],
  controllers: [ReservationsController],
  providers: [
    ReservationsService,
    ReservationsRepository,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class ReservationsModule {}
