import { Module } from '@nestjs/common';
import { UsersClient } from '../clients/users.client';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, UsersClient],
})
export class ProductsModule {}
