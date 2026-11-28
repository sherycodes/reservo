import { NOTIFICATIONS_QUEUE, NOTIFICATIONS_QUEUE_OPTIONS } from '@app/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { NotificationsModule } from './notifications.module.js';

async function bootstrap() {
  const app = await NestFactory.create(NotificationsModule, {
    bufferLogs: true,
  });
  const configService = app.get(ConfigService);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
      queue: NOTIFICATIONS_QUEUE,
      queueOptions: NOTIFICATIONS_QUEUE_OPTIONS,
      noAck: false,
      prefetchCount: 1,
      nackOnInternalError: true,
    },
  });
  app.useLogger(app.get(Logger));
  await app.startAllMicroservices();
}
await bootstrap();
