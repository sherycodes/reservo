import { BadRequestException, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { plainToInstance } from 'class-transformer';
import { validate as validateDto } from 'class-validator';
import { Strategy } from 'passport-local';
import { LoginDto } from '../dto/login.dto.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, password: string) {
    const loginDto = await this.validateLoginBody(email, password);
    return this.usersService.verifyUser(loginDto.email, loginDto.password);
  }

  private async validateLoginBody(
    email: unknown,
    password: unknown,
  ): Promise<LoginDto> {
    const loginDto = plainToInstance(LoginDto, { email, password });
    const errors = await validateDto(loginDto);

    if (errors.length > 0) {
      const messages = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );
      throw new BadRequestException(messages);
    }

    return loginDto;
  }
}
