import { IsIn, IsString, MinLength } from 'class-validator';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

export class PresignDto {
  @IsString()
  @IsIn([...TYPES])
  contentType!: (typeof TYPES)[number];

  @IsString()
  @MinLength(1)
  filename!: string;
}
