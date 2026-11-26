import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from '../prisma.module';
import { AuthController } from './auth.controller';
import { AdminGuard } from './admin.guard';

@Module({
  imports: [
    PrismaModule,
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 5 }]),
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (
          !secret ||
          secret.length < 32 ||
          secret === process.env.ADMIN_SETUP_KEY
        )
          throw new Error(
            'Set a distinct JWT_SECRET of at least 32 characters.',
          );
        return {
          secret,
          signOptions: {
            algorithm: 'HS256',
            issuer: 'writeup-tracker',
            expiresIn: '15m',
          },
          verifyOptions: { algorithms: ['HS256'], issuer: 'writeup-tracker' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AdminGuard],
  exports: [AdminGuard, JwtModule],
})
export class AuthModule {}
