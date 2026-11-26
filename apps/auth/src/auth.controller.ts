import { CurrentUser, type UserDto } from '@app/common';
import { Controller, Post, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Response } from 'express';
import { AuthService } from './auth.service.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(ThrottlerGuard, LocalAuthGuard)
  @Post('login')
  async login(
    @CurrentUser() user: UserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, expires } = await this.authService.login(user);
    res.cookie('Authentication', token, {
      httpOnly: true,
      sameSite: true,
      secure:
        this.configService.getOrThrow<string>('NODE_ENV') === 'production',
      expires,
    });

    return user;
  }
}
