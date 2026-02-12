import {
  IsIn,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class ProductCreateDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsNumber()
  @Min(1)
  lowStockThreshold: number;

  @IsNumber()
  @IsPositive()
  categoryId: number;

  @IsOptional()
  @IsString()
  @IsIn(['true', 'false'])
  isFeatured?: string;
}
