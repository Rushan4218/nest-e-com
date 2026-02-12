import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ProductService } from './product.service';
import { Public } from '../auth/decorators/public.decorator';
import { Product, Role } from 'generated/prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { ProductCreateDto } from './dto/product-create.dto';
import { ProductUpdateDto } from './dto/product-update.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductStatusUpdateDto } from './dto/product-status-update-dto';
import { ProductInventoryUpdateDto } from './dto/product-inventory-update.dto';

@UseGuards(RolesGuard)
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    const products = await this.productService.getAllProducts();
    return { message: 'Products retrieved successfully', products };
  }

  @Public()
  @Get(':identifier')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('identifier') identifier: string) {
    const isId = !isNaN(Number(identifier));
    let product: Product | null;
    if (isId) {
      product = await this.productService.getProductById(Number(identifier));
    } else {
      product = await this.productService.getProductBySlug(identifier);
    }
    if (!product) {
      throw new NotFoundException(
        `Product with identifier ${identifier} not found`,
      );
    }
    return { message: 'Product retrieved successfully', product };
  }

  @Roles(Role.admin)
  @Post()
  @UseInterceptors(FilesInterceptor('files'))
  @HttpCode(HttpStatus.CREATED)
  async createProduct(
    @Body() productCreateDto: ProductCreateDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const product = await this.productService.createProduct(
      productCreateDto,
      files,
    );
    return { message: 'Successfully created product', product };
  }

  @Roles(Role.admin)
  @Patch(':id')
  @UseInterceptors(FilesInterceptor('files'))
  @HttpCode(HttpStatus.OK)
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() productUpdateDto: ProductUpdateDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const updatedProduct = await this.productService.updateProduct(
      id,
      productUpdateDto,
      files,
    );
    return { message: 'Product updated successfully', updatedProduct };
  }

  @Roles(Role.admin)
  @Patch('/featured/:id')
  @HttpCode(HttpStatus.OK)
  async updateFeaturedStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() productStatusUpdateDto: ProductStatusUpdateDto,
  ) {
    const updatedProduct = await this.productService.updateFeaturedStatus(
      id,
      productStatusUpdateDto.isFeatured,
    );
    return {
      message: 'Product featured status updated successfully',
      updatedProduct,
    };
  }

  @Roles(Role.admin)
  @Patch('/inventory/:id')
  @HttpCode(HttpStatus.OK)
  async updateInventory(
    @Param('id', ParseIntPipe) id: number,
    @Body() productInventoryUpdateDto: ProductInventoryUpdateDto,
  ) {
    const updatedProduct = await this.productService.updateInventory(
      id,
      productInventoryUpdateDto,
    );
    return {
      message: 'Product inventory updated successfully',
      updatedProduct,
    };
  }

  @Roles(Role.admin)
  @Delete(':id')
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    const deletedProduct = await this.productService.deleteProduct(id);
    return { message: 'Successfully deleted product', deletedProduct };
  }
}
