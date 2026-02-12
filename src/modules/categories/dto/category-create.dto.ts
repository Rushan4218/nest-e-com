import { IsString, MinLength } from 'class-validator';

export class CategoryCreateDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(10)
  description: string;
}
