import { Module } from '@nestjs/common';
import { WriteupsService } from './writeups.service';
import { WriteupsController } from './writeups.controller';

import { PrismaService } from '../prisma.service';

@Module({
  controllers: [WriteupsController],
  providers: [PrismaService, WriteupsService],
})
export class WriteupsModule {}
