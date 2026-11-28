import {
  NOTIFICATIONS_SERVICE,
  type CreateChargePayload,
  type CreateChargeResponse,
  type NotifyEmailPayload,
} from '@app/common';
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private readonly stripe: Stripe;

  constructor(
    @Inject(NOTIFICATIONS_SERVICE)
    private readonly notificationsService: ClientProxy,
    private readonly configService: ConfigService,
  ) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
    );
  }

  async createCharge({
    reservationId,
    amount,
    paymentMethodId,
    email,
  }: CreateChargePayload): Promise<CreateChargeResponse> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create(
        {
          amount,
          currency: 'usd',
          payment_method: paymentMethodId,
          confirm: true,
          automatic_payment_methods: {
            enabled: true,
            allow_redirects: 'never',
          },
          metadata: { reservationId },
        },
        { idempotencyKey: reservationId },
      );

      if (paymentIntent.status !== 'succeeded') {
        throw this.paymentFailed(`Payment ${paymentIntent.status}`);
      }

      this.notificationsService.emit<void, NotifyEmailPayload>('notify_email', {
        email,
        text: `Your payment of $${(amount / 100).toFixed(2)} was successful. Your reservation (ID: ${reservationId}) is confirmed. Thank you for booking with Reservo!`,
      });

      return { paymentIntentId: paymentIntent.id };
    } catch (err) {
      if (err instanceof Stripe.errors.StripeCardError) {
        throw this.paymentFailed(err.message);
      }
      throw err;
    }
  }

  private paymentFailed(message: string): RpcException {
    return new RpcException({
      statusCode: HttpStatus.PAYMENT_REQUIRED,
      message,
    });
  }
}
