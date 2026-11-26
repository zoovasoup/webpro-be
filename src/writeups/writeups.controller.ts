import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { WriteupsService } from './writeups.service';
import { CreateWriteupDto } from './dto/create-writeup.dto';
import { UpdateWriteupDto } from './dto/update-writeup.dto';

import { AdminGuard } from '../auth/admin.guard';

@Controller('writeups')
export class WriteupsController {
  constructor(private readonly writeupsService: WriteupsService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createWriteupDto: CreateWriteupDto) {
    return this.writeupsService.create(createWriteupDto);
  }

  @Get()
  findAll() {
    return this.writeupsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.writeupsService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWriteupDto: UpdateWriteupDto,
  ) {
    return this.writeupsService.update(id, updateWriteupDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.writeupsService.remove(id);
  }
}
