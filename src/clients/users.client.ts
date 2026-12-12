import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

export interface RemoteUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

/**
 * Inter-service communication: Product Service memanggil User Service
 * lewat HTTP (GET /users/:id) untuk memvalidasi bahwa user itu ada.
 */
@Injectable()
export class UsersClient {
  private readonly logger = new Logger(UsersClient.name);
  private readonly baseUrl =
    process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  async validateUser(userId: number): Promise<RemoteUser> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}/users/${userId}`, {
        signal: AbortSignal.timeout(3000),
      });
    } catch (err) {
      this.logger.error(`User Service tidak dapat dihubungi: ${(err as Error).message}`);
      throw new ServiceUnavailableException('User Service tidak dapat dihubungi');
    }

    if (res.status === 404) {
      throw new UnauthorizedException(`User dengan ID ${userId} tidak valid`);
    }
    if (!res.ok) {
      throw new ServiceUnavailableException('User Service mengembalikan error');
    }

    // Response User Service dibungkus TransformInterceptor: { data: {...} }
    const body = (await res.json()) as { data: RemoteUser };
    return body.data;
  }
}
