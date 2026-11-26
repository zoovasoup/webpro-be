import { Module } from '@nestjs/common';
import { WriteupsService } from './writeups.service';
import { WriteupsController } from './writeups.controller';

import { PrismaModule } from '../prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [WriteupsController],
  providers: [WriteupsService],
})
export class WriteupsModule {}
