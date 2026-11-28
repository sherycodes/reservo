import { type PaymentIntentDto } from '@app/common';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateChargeDto implements PaymentIntentDto {
  @IsString()
  @IsNotEmpty()
  reservationId: string;

  @IsInt()
  @Min(50)
  amount: number;

  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;
}
