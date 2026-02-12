import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CategoryService } from './category.service';
import { Public } from '../auth/decorators/public.decorator';
import { Role } from 'generated/prisma/enums';
import { Roles } from '../auth/decorators/roles.decorator';
import { CategoryCreateDto } from './dto/category-create.dto';
import { CategoryUpdateDto } from './dto/category-update.dto';
import type { Express } from 'express';

@Controller('categories')
@UseGuards(RolesGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAllCategories() {
    const categories = await this.categoryService.getAllCategories();
    return { message: 'Categories fetched successfully', categories };
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findCategoryById(@Param('id', ParseIntPipe) id: number) {
    const category = await this.categoryService.getCategoryById(id);
    return { message: 'Category fetched successfully', category };
  }

  @Roles(Role.admin)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.CREATED)
  async createCategory(
    @Body() createCategoryDto: CategoryCreateDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const category = await this.categoryService.createCategory(
      createCategoryDto,
      file,
    );
    return { message: 'category created successfully', category };
  }

  @Roles(Role.admin)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: CategoryUpdateDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const updatedCategory = await this.categoryService.updateCategory(
      id,
      updateCategoryDto,
      file,
    );
    return { message: 'category updated successfully', updatedCategory };
  }

  @Roles(Role.admin)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteCategory(@Param('id', ParseIntPipe) id: number) {
    const deletedCategory = await this.categoryService.deleteCategory(id);
    return { message: 'Successfully deleted category', deletedCategory };
  }
}
