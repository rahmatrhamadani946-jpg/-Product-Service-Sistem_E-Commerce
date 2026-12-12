import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { UsersClient } from '../clients/users.client';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  const validateUser = jest.fn();

  beforeEach(() => {
    validateUser.mockReset();
    service = new ProductsService({ validateUser } as unknown as UsersClient);
  });

  const dto = { name: 'Mouse', slug: 'mouse', category: 'electronics', price: 150000, stock: 5 };

  it('menolak slug duplikat saat create & update (409)', async () => {
    await expect(service.create({ ...dto, slug: 'laptop' })).rejects.toBeInstanceOf(ConflictException);
    const p = await service.create(dto);
    await expect(service.update(p.id, { slug: 'laptop' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('memperbolehkan update dengan slug miliknya sendiri', async () => {
    const p = await service.create(dto);
    await expect(service.update(p.id, { slug: 'mouse', stock: 1 })).resolves.toMatchObject({ stock: 1 });
  });

  it('memfilter berdasarkan category, minPrice, maxPrice', async () => {
    await service.create(dto);
    await service.create({ ...dto, slug: 'meja', category: 'furniture', price: 900000 });
    expect((await service.findAll({ category: 'ELECTRONICS' })).map((p) => p.slug)).toEqual(['laptop', 'mouse']);
    expect((await service.findAll({ minPrice: 100000, maxPrice: 1000000 })).map((p) => p.slug)).toEqual(['mouse', 'meja']);
    await expect(service.findAll({ minPrice: 10, maxPrice: 5 })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('memvalidasi user ke User Service hanya jika userId diberikan', async () => {
    validateUser.mockResolvedValue({ id: 1 });
    await service.create(dto);
    expect(validateUser).not.toHaveBeenCalled();
    const p = await service.create({ ...dto, slug: 'mouse-2' }, 1);
    expect(validateUser).toHaveBeenCalledWith(1);
    expect(p.createdBy).toBe(1);
  });

  it('melempar 404 untuk produk yang tidak ada', async () => {
    await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
