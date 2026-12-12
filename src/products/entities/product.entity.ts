export class Product {
  id: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
  createdBy?: number;
  createdAt: Date;
}
