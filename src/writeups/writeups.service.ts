import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateWriteupDto } from './dto/create-writeup.dto';
import { UpdateWriteupDto } from './dto/update-writeup.dto';
import { Writeup } from './entities/writeup.entity';
import { initialWriteups } from './seed';

@Injectable()
export class WriteupsService {
  private readonly entries = initialWriteups.map((entry) => ({ ...entry }));
  private nextId = Math.max(...this.entries.map((entry) => entry.id)) + 1;

  findAll() {
    return this.entries;
  }

  findOne(id: number) {
    const entry = this.entries.find((item) => item.id === id);
    if (!entry) throw new NotFoundException('Writeup tidak ditemukan.');
    return entry;
  }

  private checkTitle(
    title: string,
    platform: Writeup['platform'],
    except?: number,
  ) {
    if (
      this.entries.some(
        (item) =>
          item.id !== except &&
          item.platform === platform &&
          item.title.toLowerCase() === title.toLowerCase(),
      )
    ) {
      throw new ConflictException('Judul sudah digunakan di platform ini.');
    }
  }

  create(data: CreateWriteupDto) {
    const title = data.title.trim();
    this.checkTitle(title, data.platform);
    const entry = {
      platform: data.platform,
      difficulty: data.difficulty,
      date: data.date,
      status: data.status,
      id: this.nextId++,
      title,
      notes: data.notes?.trim() ?? '',
    };
    this.entries.unshift(entry);
    return entry;
  }

  update(id: number, data: UpdateWriteupDto) {
    const entry = this.findOne(id);
    const title = data.title?.trim() ?? entry.title;
    const platform = data.platform ?? entry.platform;
    this.checkTitle(title, platform, id);
    Object.assign(entry, {
      title,
      platform,
      date: data.date ?? entry.date,
      difficulty: data.difficulty ?? entry.difficulty,
      status: data.status ?? entry.status,
      notes: data.notes?.trim() ?? entry.notes,
    });
    return entry;
  }

  remove(id: number) {
    const entry = this.findOne(id);
    this.entries.splice(this.entries.indexOf(entry), 1);
    return entry;
  }
}
