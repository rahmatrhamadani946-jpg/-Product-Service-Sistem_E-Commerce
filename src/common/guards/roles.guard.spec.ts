import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

const ctx = (headers: Record<string, string>) =>
  ({
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  const make = (roles?: string[]) => {
    const reflector = { getAllAndOverride: () => roles } as unknown as Reflector;
    return new RolesGuard(reflector);
  };

  it('mengizinkan route tanpa @Roles()', () => {
    expect(make(undefined).canActivate(ctx({}))).toBe(true);
  });

  it('mengizinkan role yang sesuai', () => {
    expect(make(['admin']).canActivate(ctx({ 'x-user-role': 'admin' }))).toBe(true);
  });

  it('menolak role yang tidak sesuai atau header kosong (403)', () => {
    expect(() => make(['admin']).canActivate(ctx({ 'x-user-role': 'user' }))).toThrow(ForbiddenException);
    expect(() => make(['admin']).canActivate(ctx({}))).toThrow(ForbiddenException);
  });
});
