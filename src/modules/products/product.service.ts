import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductRepository } from './product.repository';
import { Product } from 'generated/prisma/client';
import { CategoryCreateDto } from '../categories/dto/category-create.dto';
import { ProductCreateDto } from './dto/product-create.dto';
import { ProductUpdateDto } from './dto/product-update.dto';
import { deleteFiles } from 'src/utils/deleteFiles';
import slugify from 'slugify';
import { randomUUID } from 'crypto';

@Injectable()
export class ProductService {
  constructor(private readonly productRepo: ProductRepository) {}

  async getAllProducts(): Promise<Product[]> {
    return await this.productRepo.findAll();
  }

  async getProductById(id: number): Promise<Product | null> {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found.`);
    }
    return product;
  }
  async getProductBySlug(slug: string): Promise<Product | null> {
    const product = await this.productRepo.findBySlug(slug);
    if (!product) {
      throw new NotFoundException(`Product with slug ${slug} not found.`);
    }
    return product;
  }
  private async generateUniqueSlug(name: string): Promise<string> {
    const baseSlug = slugify(name, {
      lower: true,
      strict: true,
      trim: true,
    });
    let slug = baseSlug;
    let count = 1;

    while (await this.productRepo.findBySlug(slug)) {
      slug = `${baseSlug}-${count}`;
      count++;
    }

    return slug;
  }
  private generateSku(): string {
    return `SKU-${randomUUID().slice(0, 8).toUpperCase()}`;
  }
  async createProduct(
    data: ProductCreateDto,
    files: Express.Multer.File[],
  ): Promise<Product> {
    if (files.length === 0) {
      throw new BadRequestException('Atleast one image is required.');
    }
    const imageUrls = files.map((file) => `/uploads/${file.filename}`);
    const slug = await this.generateUniqueSlug(data.name);
    const sku = this.generateSku();
    return this.productRepo.create({
      name: data.name,
      sku,
      slug,
      description: data.description,
      price: data.price,
      quantity: data.quantity,
      lowStockThreshold: data.lowStockThreshold,
      category: { connect: { id: data.categoryId } },
      imageUrls,
      isFeatured: data.isFeatured ? data.isFeatured === 'true' : undefined,
    });
  }

  async updateProduct(
    id: number,
    data: ProductUpdateDto,
    files?: Express.Multer.File[],
  ): Promise<Product> {
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    const newImageUrls =
      files?.map((file) => `/uploads/${file.filename}`) ?? [];
    const existingImageUrls = data.existingImageUrls ?? [];
    const removedImageUrls = existing.imageUrls.filter(
      (imageUrl) => !existingImageUrls.includes(imageUrl),
    );

    const imageUrls = [...newImageUrls, ...existingImageUrls];

    const product = await this.productRepo.update(id, {
      name: data.name,
      description: data.description,
      price: data.price,
      category: { connect: { id: data.categoryId } },
      imageUrls,
    });

    //delete removed images
    await deleteFiles(removedImageUrls);
    return product;
  }

  async updateFeaturedStatus(
    id: number,
    isFeatured: boolean,
  ): Promise<Product> {
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const product = await this.productRepo.updateFeaturedStatus(id, isFeatured);
    return product;
  }

  async updateInventory(
    id: number,
    inventoryData: { quantity: number; lowStockThreshold: number },
  ) {
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const product = await this.productRepo.updateInventory(id, inventoryData);
    return product;
  }

  async deleteProduct(id: number) {
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const deleted = await this.productRepo.delete(id);
    await deleteFiles(existing.imageUrls);
    return deleted;
  }
}
