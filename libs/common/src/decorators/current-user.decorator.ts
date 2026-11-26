import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDto } from '../types/index.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UserDto => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
