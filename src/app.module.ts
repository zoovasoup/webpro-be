import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WriteupsModule } from './writeups/writeups.module';

@Module({
  imports: [WriteupsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
