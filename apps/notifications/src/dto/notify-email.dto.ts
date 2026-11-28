import { type NotifyEmailPayload } from '@app/common';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class NotifyEmailDto implements NotifyEmailPayload {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  text: string;
}
