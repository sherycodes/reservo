import { Controller, Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { NotifyEmailDto } from './dto/notify-email.dto.js';
import { NotificationsService } from './notifications.service.js';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern<string>('notify_email')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async notifyUser(
    @Payload() data: NotifyEmailDto,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const message = context.getMessage();

    try {
      await this.notificationsService.notifyEmail(data);
      channel.ack(message);
      this.logger.log(`Email sent to ${data.email}`);
    } catch (err) {
      channel.nack(message, false, true);
      this.logger.error(
        { err, email: data.email },
        'Failed to send email, requeued',
      );
    }
  }
}
