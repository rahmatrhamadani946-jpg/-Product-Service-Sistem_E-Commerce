import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/** Menandai route hanya boleh diakses oleh role tertentu. */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
