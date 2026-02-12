import { IsNumber, Min } from 'class-validator';

export class ProductInventoryUpdateDto {
  @IsNumber()
  @Min(0)
  quantity: number;
  @IsNumber()
  @Min(0)
  lowStockThreshold: number;
}
