import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import { type NotifyEmailPayload } from '@app/common';

@Injectable()
export class NotificationsService {
  private readonly transport: Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transport = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: configService.getOrThrow<string>('SMTP_USER'),
        clientId: configService.getOrThrow<string>('GOOGLE_OAUTH_CLIENT_ID'),
        clientSecret: configService.getOrThrow<string>(
          'GOOGLE_OAUTH_CLIENT_SECRET',
        ),
        refreshToken: configService.getOrThrow<string>(
          'GOOGLE_OAUTH_REFRESH_TOKEN',
        ),
      },
    });
  }

  async notifyEmail({ email, text }: NotifyEmailPayload) {
    await this.transport.sendMail({
      from: this.configService.getOrThrow<string>('SMTP_USER'),
      to: email,
      subject: 'Reservo Notification',
      text,
    });
  }
}
