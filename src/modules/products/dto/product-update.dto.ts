import { PartialType } from '@nestjs/mapped-types';
import { ProductCreateDto } from './product-create.dto';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class ProductUpdateDto extends PartialType(ProductCreateDto) {
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @IsString({ each: true })
  existingImageUrls: string[];
}
