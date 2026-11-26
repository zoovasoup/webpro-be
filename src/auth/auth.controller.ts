import {
  BadRequestException,
  Header,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Headers,
  HttpCode,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Prisma } from '@prisma/client';
import { compare, hash } from 'bcrypt';
import { IsString, Length } from 'class-validator';
import { timingSafeEqual, createHash } from 'node:crypto';
import { PrismaService } from '../prisma.service';

class Credentials {
  @IsString()
  @Length(12, 72)
  password: string;
}

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly db: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  @Post('register')
  async register(
    @Headers('x-setup-key') key: string | undefined,
    @Body() data: Credentials,
  ) {
    const secret = process.env.ADMIN_SETUP_KEY;
    const digest = (s: string) => createHash('sha256').update(s).digest();
    if (
      !secret ||
      secret.length < 32 ||
      !key ||
      !timingSafeEqual(digest(secret), digest(key))
    )
      throw new ForbiddenException('Pendaftaran admin tidak tersedia.');
    if (Buffer.byteLength(data.password) > 72)
      throw new BadRequestException('Maksimum 72 byte.');
    const passwordHash = await hash(data.password, 12);
    try {
      await this.db.admin.create({ data: { passwordHash } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      )
        throw new ConflictException('Akun admin sudah terdaftar.');
      throw error;
    }
    return { username: 'admin' };
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async login(@Body() data: Credentials) {
    const admin = await this.db.admin.findUnique({ where: { id: 1 } });
    if (
      !admin ||
      Buffer.byteLength(data.password) > 72 ||
      !(await compare(data.password, admin.passwordHash))
    )
      throw new UnauthorizedException('Kata sandi salah.');
    return { accessToken: await this.jwt.signAsync({ sub: 'admin' }) };
  }
}
