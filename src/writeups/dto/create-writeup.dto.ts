import {
  IsDateString,
  IsIn,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import {
  DIFFICULTIES,
  PLATFORMS,
  STATUSES,
  type Writeup,
} from '../entities/writeup.entity';

export class CreateWriteupDto {
  @IsString()
  @Matches(/\S/)
  title: string;

  @IsIn(PLATFORMS)
  platform: Writeup['platform'];

  @IsIn(DIFFICULTIES)
  difficulty: Writeup['difficulty'];

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @IsIn(STATUSES)
  status: Writeup['status'];

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  notes?: string;
}
