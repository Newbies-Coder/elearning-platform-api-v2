import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { CreatePermissionBodyType, HTTPMethodType, PermissionType } from './permission.model'

@Injectable()
export class PermissionRepository {
  constructor(private readonly prismaService: PrismaService) {}
  /**
   * Creates a new permission record in the database.
   *
   * @param params - The parameters for creating a permission.
   * @param params.data - The validated permission data (name, description, path, method).
   * @param params.createdById - The ID of the user creating this permission, or null if not applicable.
   * @returns A Promise that resolves to the created permission record.
   **/
  async create({
    data,
    createdById,
  }: {
    data: CreatePermissionBodyType
    createdById: number | null
  }): Promise<PermissionType> {
    return await this.prismaService.permission.create({
      data: {
        ...data,
        createdById,
      },
    })
  }
  /**
   * Finds a permission by its path and HTTP method.
   * Useful for checking if a permission already exists before creating or updating.
   * @param path - The API path associated with the permission.
   * @param method - The HTTP method (GET, POST, PUT, DELETE, etc.).
   * @param excludeId - (Optional) If provided, exclude this permission ID from the search (useful for updates).
   * @param includeDeleted - (Optional) Whether to include soft-deleted permissions in the search. Defaults to false.
   * @returns A Promise that resolves to the found permission, or null if no match is found.
   **/
  async findByPathAndMethod(
    path: string,
    method: HTTPMethodType,
    excludeId?: number,
    includeDeleted: boolean = false,
  ): Promise<PermissionType | null> {
    const whereClause: any = {
      path,
      method,
    }

    if (excludeId) {
      whereClause.id = { not: excludeId }
    }

    if (!includeDeleted) {
      whereClause.deletedAt = null
    }

    return await this.prismaService.permission.findFirst({
      where: whereClause,
    })
  }
}
