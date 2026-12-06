import { Injectable } from '@nestjs/common';
import type { Profile } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

export const DEFAULT_PROFILE = {
  name: 'zoovasoup',
  headline: 'Security researcher. CTF writeups, projects, and notes.',
  bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.\n\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  github: 'https://github.com/zoovasoup',
  instagram: 'https://instagram.com/zoovasoup',
  x: '',
};

const FIELDS = ['name', 'headline', 'bio', 'github', 'instagram', 'x'] as const;

function toResponse(row: Profile) {
  return Object.fromEntries(FIELDS.map((field) => [field, row[field]]));
}

@Injectable()
export class ProfileService {
  constructor(private readonly db: PrismaService) {}

  async get() {
    const row = await this.db.profile.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1, ...DEFAULT_PROFILE },
    });
    return toResponse(row);
  }

  async update(data: UpdateProfileDto) {
    const clean = {
      name: data.name.trim(),
      headline: data.headline.trim(),
      bio: data.bio.trim(),
      github: data.github.trim(),
      instagram: data.instagram.trim(),
      x: data.x.trim(),
    };
    const row = await this.db.profile.upsert({
      where: { id: 1 },
      update: clean,
      create: { id: 1, ...clean },
    });
    return toResponse(row);
  }
}
