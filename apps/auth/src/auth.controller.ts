import { CurrentUser, type AuthUser } from '@app/common';
import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CookieOptions, type Response } from 'express';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: true,
      secure:
        this.configService.getOrThrow<string>('NODE_ENV') === 'production',
    };
  }

  @UseGuards(ThrottlerGuard, LocalAuthGuard)
  @Post('login')
  async login(
    @CurrentUser() user: AuthUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, expires } = await this.authService.login(user);
    res.cookie('Authentication', token, {
      ...this.cookieOptions(),
      expires,
    });

    return user;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie('Authentication', this.cookieOptions());
  }

  @UseGuards(JwtAuthGuard)
  @MessagePattern('authenticate')
  authenticate(@Payload() payload: { user: AuthUser }) {
    return payload.user;
  }
}
