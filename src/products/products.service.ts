import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { UsersClient } from '../clients/users.client';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';
import { CreateProductDto } from './dto/create-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(private readonly usersClient: UsersClient) {}

  // "Database" in-memory milik Product Service (database per service)
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      category: 'electronics',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, {
      excludeExtraneousValues: true,
    });
  }

  private findEntity(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new ResourceNotFoundException('Produk', id);
    }
    return product;
  }

  private assertSlugAvailable(slug: string, ignoreId?: number) {
    const taken = this.products.find((p) => p.slug === slug && p.id !== ignoreId);
    if (taken) {
      throw new ConflictException(`Slug '${slug}' sudah digunakan`);
    }
  }

  async findAll(filter: FilterProductDto = {}): Promise<ProductResponseDto[]> {
    const { category, minPrice, maxPrice } = filter;
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestException('minPrice tidak boleh lebih besar dari maxPrice');
    }

    return this.products
      .filter((p) => !category || p.category.toLowerCase() === category.toLowerCase())
      .filter((p) => minPrice === undefined || p.price >= minPrice)
      .filter((p) => maxPrice === undefined || p.price <= maxPrice)
      .map((p) => this.toResponse(p));
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    return this.toResponse(this.findEntity(id));
  }

  /**
   * @param userId (opsional) ID user pembuat produk; divalidasi ke User Service.
   */
  async create(dto: CreateProductDto, userId?: number): Promise<ProductResponseDto> {
    this.assertSlugAvailable(dto.slug);
    if (userId !== undefined) {
      await this.usersClient.validateUser(userId);
    }

    const product: Product = {
      id: this.nextId++,
      ...dto,
      category: dto.category ?? 'uncategorized',
      createdBy: userId,
      createdAt: new Date(),
    };
    this.products.push(product);
    return this.toResponse(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = this.findEntity(id);
    if (dto.slug && dto.slug !== product.slug) {
      this.assertSlugAvailable(dto.slug, id);
    }
    Object.assign(product, dto);
    return this.toResponse(product);
  }

  async remove(id: number): Promise<void> {
    const product = this.findEntity(id);
    this.products = this.products.filter((p) => p !== product);
  }
}
