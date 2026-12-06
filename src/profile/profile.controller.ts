import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  find() {
    return this.profile.get();
  }

  @UseGuards(AdminGuard)
  @Put()
  update(@Body() data: UpdateProfileDto) {
    return this.profile.update(data);
  }
}
