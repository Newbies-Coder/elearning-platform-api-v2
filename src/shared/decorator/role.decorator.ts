// src/shared/decorators/seller.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common'

import { SetMetadata } from '@nestjs/common'
import { RoleName } from '../constants/role.constant'
import { RoleGuard } from '../guards/role.guard'

export const ROLES_KEY = 'roles'
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles)
// Decorator to restrict access to Seller role
export function SellerOnly() {
  return applyDecorators(SetMetadata(ROLES_KEY, [RoleName.Seller]), UseGuards(RoleGuard))
}
// Decorator to restrict access to Admin role
export function AdminOnly() {
  return applyDecorators(SetMetadata(ROLES_KEY, [RoleName.Admin]), UseGuards(RoleGuard))
}
// Decorator to restrict access to Client role
export function ClientOnly() {
  return applyDecorators(SetMetadata(ROLES_KEY, [RoleName.Client]), UseGuards(RoleGuard))
}
