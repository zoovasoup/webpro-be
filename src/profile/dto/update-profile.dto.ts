import {
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(60)
  name: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(140)
  headline: string;

  @IsString()
  @MaxLength(2000)
  bio: string;

  @ValidateIf((_, value: unknown) => value !== '')
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(200)
  @IsString()
  github: string;

  @ValidateIf((_, value: unknown) => value !== '')
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(200)
  @IsString()
  instagram: string;

  @ValidateIf((_, value: unknown) => value !== '')
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(200)
  @IsString()
  x: string;
}
