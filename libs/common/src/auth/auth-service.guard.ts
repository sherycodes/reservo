import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AUTH_SERVICE } from '../constants/services.js';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, map, tap } from 'rxjs';

@Injectable()
export class AuthServiceGuard implements CanActivate {
  constructor(@Inject(AUTH_SERVICE) private readonly authClient: ClientProxy) {}

  canActivate(context: ExecutionContext) {
    const jwt = context.switchToHttp().getRequest().cookies?.Authentication;
    if (!jwt) {
      throw new UnauthorizedException();
    }
    return this.authClient.send('authenticate', { Authentication: jwt }).pipe(
      tap((user) => {
        context.switchToHttp().getRequest().user = user;
      }),
      map(() => true),
      catchError(() => {
        throw new UnauthorizedException();
      }),
    );
  }
}
