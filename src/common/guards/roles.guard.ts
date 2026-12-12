import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Guard otorisasi berbasis role.
 * Simulasi: role dibaca dari header `x-user-role`
 * (pada implementasi nyata role diambil dari payload JWT).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Route tanpa @Roles() bersifat publik
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userRole = request.headers['x-user-role'];

    if (!userRole) {
      throw new ForbiddenException('Header x-user-role wajib disertakan');
    }
    if (!requiredRoles.includes(userRole)) {
      throw new ForbiddenException(
        `Role '${userRole}' tidak diizinkan. Dibutuhkan: ${requiredRoles.join(', ')}`,
      );
    }
    return true;
  }
}
