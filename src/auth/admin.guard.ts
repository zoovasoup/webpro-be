import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const header = context.switchToHttp().getRequest<Request>()
      .headers.authorization;
    const token = /^Bearer (\S+)$/i.exec(header ?? '')?.[1];
    if (token) {
      try {
        const claims = await this.jwt.verifyAsync<{ sub: string; exp: number }>(
          token,
        );
        if (claims.sub === 'admin' && typeof claims.exp === 'number')
          return true;
      } catch {
        /* Invalid or expired: same response as a missing token. */
      }
    }
    throw new UnauthorizedException('Silakan masuk sebagai admin.');
  }
}
