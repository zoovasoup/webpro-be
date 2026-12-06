import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WriteupsModule } from './writeups/writeups.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [WriteupsModule, ProfileModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
