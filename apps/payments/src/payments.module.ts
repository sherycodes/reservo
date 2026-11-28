import {
  LoggerModule,
  NOTIFICATIONS_QUEUE,
  NOTIFICATIONS_QUEUE_OPTIONS,
  NOTIFICATIONS_SERVICE,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { z } from 'zod';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/payments/.env',
      validationSchema: z.object({
        HTTP_PORT: z.coerce.number<number>().min(1).max(65535).default(3003),
        TCP_PORT: z.coerce.number<number>().min(1).max(65535).default(3004),
        STRIPE_SECRET_KEY: z.string().min(1, 'STRIPE_SECRET_KEY is required'),
        RABBITMQ_URI: z.string().min(1, 'RABBITMQ_URI is required'),
      }),
    }),
    ClientsModule.registerAsync({
      clients: [
        {
          name: NOTIFICATIONS_SERVICE,
          useFactory: (configService: ConfigService) => ({
            transport: Transport.RMQ,
            options: {
              urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
              queue: NOTIFICATIONS_QUEUE,
              queueOptions: NOTIFICATIONS_QUEUE_OPTIONS,
              persistent: true,
            },
          }),
          inject: [ConfigService],
        },
      ],
    }),
    LoggerModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
