import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Writeup } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateWriteupDto } from './dto/create-writeup.dto';
import { UpdateWriteupDto } from './dto/update-writeup.dto';

function toResponse(row: Writeup) {
  return { ...row, date: row.date.toISOString().slice(0, 10) };
}

@Injectable()
export class WriteupsService {
  constructor(private readonly db: PrismaService) {}

  async findAll() {
    const rows = await this.db.writeup.findMany({ orderBy: { id: 'desc' } });
    return rows.map(toResponse);
  }

  private async result(query: Promise<Writeup>) {
    try {
      return toResponse(await query);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002')
          throw new ConflictException('Judul sudah digunakan di platform ini.');
        if (error.code === 'P2025')
          throw new NotFoundException('Writeup tidak ditemukan.');
      }
      throw error;
    }
  }

  findOne(id: number) {
    return this.result(this.db.writeup.findUniqueOrThrow({ where: { id } }));
  }

  create(data: CreateWriteupDto) {
    return this.result(
      this.db.writeup.create({
        data: {
          title: data.title.trim(),
          platform: data.platform,
          difficulty: data.difficulty,
          status: data.status,
          date: new Date(data.date),
          notes: data.notes?.trim(),
        },
      }),
    );
  }

  update(id: number, data: UpdateWriteupDto) {
    return this.result(
      this.db.writeup.update({
        where: { id },
        data: {
          title: data.title?.trim(),
          platform: data.platform,
          difficulty: data.difficulty,
          status: data.status,
          date: data.date && new Date(data.date),
          notes: data.notes?.trim(),
        },
      }),
    );
  }

  remove(id: number) {
    return this.result(this.db.writeup.delete({ where: { id } }));
  }
}
