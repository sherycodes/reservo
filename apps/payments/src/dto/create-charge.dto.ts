import { type CreateChargePayload } from '@app/common';
import { IsEmail, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateChargeDto implements CreateChargePayload {
  @IsString()
  @IsNotEmpty()
  reservationId: string;

  @IsInt()
  @Min(50)
  amount: number;

  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;

  @IsEmail()
  email: string;
}
