import { Module } from '@nestjs/common';
import { WriteupsService } from './writeups.service';
import { WriteupsController } from './writeups.controller';

@Module({
  controllers: [WriteupsController],
  providers: [WriteupsService],
})
export class WriteupsModule {}
