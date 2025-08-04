// src/shared/decorators/seller.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common'

import { SetMetadata } from '@nestjs/common'
import { RoleName } from '../constants/role.constant'
import { RolesGuard } from '../guards/roles.guard'

export const ROLES_KEY = 'roles'
// Decorator to restrict access to Seller role
export function SellerOnly() {
  return applyDecorators(SetMetadata(ROLES_KEY, [RoleName.Seller]), UseGuards(RolesGuard))
}
// Decorator to restrict access to Admin role
export function AdminOnly() {
  return applyDecorators(SetMetadata(ROLES_KEY, [RoleName.Admin]), UseGuards(RolesGuard))
}
