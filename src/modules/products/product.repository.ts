import { Injectable } from '@nestjs/common';
import { Prisma, Product } from 'generated/prisma/client';
import { ProductUpdateInput } from 'generated/prisma/models';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }
  findById(id: number): Promise<Product | null> {
    return this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
  }
  findBySlug(slug: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { slug } });
  }
  create(data: Prisma.ProductCreateInput): Promise<Product> {
    return this.prisma.product.create({ data });
  }
  update(id: number, data: ProductUpdateInput): Promise<Product> {
    return this.prisma.product.update({ where: { id }, data });
  }
  updateFeaturedStatus(id: number, isFeatured: boolean): Promise<Product> {
    return this.prisma.product.update({ where: { id }, data: { isFeatured } });
  }
  updateInventory(
    id: number,
    inventoryData: { quantity: number; lowStockThreshold: number },
  ) {
    return this.prisma.product.update({
      where: { id },
      data: {
        quantity: inventoryData.quantity,
        lowStockThreshold: inventoryData.lowStockThreshold,
      },
    });
  }
  delete(id: number) {
    return this.prisma.product.delete({ where: { id } });
  }
}
