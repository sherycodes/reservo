import { type CreateChargeResponse } from '@app/common';
import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RpcException } from '@nestjs/microservices';
import Stripe from 'stripe';
import { CreateChargeDto } from './dto/create-charge.dto.js';

@Injectable()
export class PaymentsService {
  private readonly stripe: Stripe;

  constructor(configService: ConfigService) {
    this.stripe = new Stripe(
      configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
    );
  }

  async createCharge({
    reservationId,
    amount,
    paymentMethodId,
  }: CreateChargeDto): Promise<CreateChargeResponse> {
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
