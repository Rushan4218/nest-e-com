import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoryRepository } from './category.repository';
import { Category } from 'generated/prisma/client';
import { CategoryCreateDto } from './dto/category-create.dto';
import { CategoryUpdateDto } from './dto/category-update.dto';
import { deleteFiles } from 'src/utils/deleteFiles';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepo: CategoryRepository) {}

  async getAllCategories(): Promise<Category[]> {
    return await this.categoryRepo.findAll();
  }

  async getCategoryById(id: number): Promise<Category | null> {
    const category = await this.categoryRepo.findById(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async createCategory(
    data: CategoryCreateDto,
    file: Express.Multer.File,
  ): Promise<Category> {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    const existingCategory = await this.categoryRepo.findByName(data.name);
    if (existingCategory) {
      throw new ConflictException('Category already exists');
    }
    const imageUrl = `/uploads/${file.filename}`;
    return this.categoryRepo.create({ ...data, imageUrl });
  }

  async updateCategory(
    id: number,
    data: CategoryUpdateDto,
    file?: Express.Multer.File,
  ): Promise<Category | null> {
    const existing = await this.categoryRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    let imageUrl: string | undefined = undefined;
    if (file) {
      imageUrl = `/uploads/${file.filename}`;
    }
    const category = await this.categoryRepo.update(id, { ...data, imageUrl });

    if (file) {
      // delete previous image if new was uploaded
      await deleteFiles([existing.imageUrl]);
    }

    return category;
  }

  async deleteCategory(id: number) {
    const category = await this.categoryRepo.findById(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    const deleted = this.categoryRepo.delete(id);
    //delete the image
    await deleteFiles[category.imageUrl];
    return deleted;
  }
}
