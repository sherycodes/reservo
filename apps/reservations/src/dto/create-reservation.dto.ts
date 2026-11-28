import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty, IsString } from 'class-validator';
import { IsAfter } from '../decorators/is-after.decorator.js';

export class CreateReservationDto {
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  @IsAfter('startDate')
  endDate: Date;

  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;
}
