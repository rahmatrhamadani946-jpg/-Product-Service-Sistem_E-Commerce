import { NotFoundException } from '@nestjs/common';

/**
 * Custom exception untuk resource yang tidak ditemukan (HTTP 404).
 * Contoh: throw new ResourceNotFoundException('User', 5);
 */
export class ResourceNotFoundException extends NotFoundException {
  constructor(resource: string, id: number | string) {
    super(`${resource} dengan ID ${id} tidak ditemukan`);
  }
}
