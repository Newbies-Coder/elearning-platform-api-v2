import { Injectable } from '@nestjs/common'
import { RoleType } from '../auth/auth.model'
import { PrismaService } from 'src/shared/services/prisma.service'
import { CreateRoleBodyType, RoleWithPermissionsType, RoleWithRelationsType } from './role.model'

@Injectable()
export class RoleRepository {
  constructor(private readonly prismaService: PrismaService) {}
  /**
   * Finds a role by its name.
   * @param name - The role name to search for.
   * @param excludeId - (Optional) If provided, exclude this role ID from the search (useful when updating).
   * @param includeDeleted - (Optional) Whether to include soft-deleted roles in the search. Defaults to false.
   * @returns A Promise resolving to the role record if found, or null if not found.
   */
  async findByName(name: string, excludeId?: number, includeDeleted: boolean = false): Promise<RoleType | null> {
    const payload: any = {
      name,
    }

    if (excludeId) {
      payload.id = { not: excludeId }
    }

    if (!includeDeleted) {
      payload.deletedAt = null
    }

    return await this.prismaService.role.findFirst({
      where: payload,
    })
  }
  /**
   * Creates a new role in the database.
   * @param params - The parameters for creating a role.
   * @param params.data - The validated role data (name, description, isActive).
   * @param params.createdById - The ID of the user creating the role, or null if not applicable.
   * @returns A Promise resolving to the created role record.
   */
  async createRole({ data, createdById }: { data: CreateRoleBodyType; createdById: number | null }): Promise<RoleType> {
    return await this.prismaService.role.create({
      data: {
        ...data,
        createdById,
      },
    })
  }

  /**
   * Assigns a list of permissions to a role (overwrites existing permissions).
   * @param roleId - The ID of the role to update.
   * @param permissionIds - An array of permission IDs to assign to the role.
   * @returns A Promise resolving to the updated role with its assigned permissions.
   */
  async assignPermissionsToRole(roleId: number, permissionIds: number[]): Promise<RoleWithRelationsType> {
    return await this.prismaService.role.update({
      where: { id: roleId },
      data: {
        permissions: {
          set: permissionIds.map((permissionId) => ({ id: permissionId })),
        },
      },
      include: {
        permissions: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true,
            description: true,
            path: true,
            method: true,
          },
        },
      },
    })
  }
  /**
   * Finds a role by its ID, including its permissions.
   * @param id - The ID of the role to find.
   * @returns A Promise resolving to the role with permissions, or null if not found or deleted.
   */
  async findOne(id: number): Promise<RoleWithPermissionsType | null> {
    return await this.prismaService.role.findUnique({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        permissions: {
          where: { deletedAt: null },
        },
      },
    })
  }
}
