import { IsBoolean } from 'class-validator';

export class ProductStatusUpdateDto {
  @IsBoolean()
  isFeatured: boolean;
}
