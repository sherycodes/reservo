import { LoggerModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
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
      }),
    }),
    LoggerModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
