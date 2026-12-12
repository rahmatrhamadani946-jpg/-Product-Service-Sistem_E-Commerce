# Product Service (port 3002)

Microservice pengelola produk — Praktikum Backend Development, Pertemuan 8 (NestJS).

## Menjalankan
```bash
npm install
npm run start:dev      # http://localhost:3002  (ubah dengan PORT=xxxx)
npm test               # unit test (butuh Node.js 24.9+ untuk Jest versi ini)
```
Variabel lingkungan opsional: `USER_SERVICE_URL` (default `http://localhost:3001`).

## Endpoint
| Method | Path | Akses | Keterangan |
|---|---|---|---|
| GET | /products | publik | Filter: `?category=electronics&minPrice=100000&maxPrice=...` |
| GET | /products/:id | publik | 404 jika tidak ada |
| POST | /products | publik | 201 / 400 validasi / 409 slug sudah dipakai. Header opsional `x-user-id` divalidasi ke User Service |
| PUT | /products/:id | header `x-user-role: admin` | 409 jika slug bentrok |
| DELETE | /products/:id | header `x-user-role: admin` | 204 / 404 |

## Fitur utama
- `ValidationPipe` global (whitelist, forbidNonWhitelisted, transform, forbidUnknownValues)
- DTO: `CreateProductDto`, `UpdateProductDto` (PartialType), `FilterProductDto` (query string), `ProductResponseDto`
- Validasi slug unik, `TransformInterceptor`, `LoggingInterceptor`, `RolesGuard`, `ResourceNotFoundException`
- Inter-service communication: `UsersClient` memanggil `GET {USER_SERVICE_URL}/users/:id`
  (401 jika user tidak valid, 503 jika User Service tidak dapat dihubungi)

## Contoh
```bash
curl "http://localhost:3002/products?category=electronics&minPrice=100000"
curl -X POST http://localhost:3002/products -H "Content-Type: application/json" -H "x-user-id: 1" \
  -d '{"name":"Keyboard","slug":"keyboard","category":"electronics","price":500000,"stock":25}'
curl -X DELETE http://localhost:3002/products/2 -H "x-user-role: admin"
```
