import { ConflictException, Injectable } from '@nestjs/common'
import { CreatePermissionBodyType, PermissionResponseType } from './permission.model'
import { isUniqueConstraintPrismaError } from 'src/shared/helper'
import { PermissionRepository } from './permission.repo'
import { InternalCreatePermissionErrorException, PermissionAlreadyExistsException } from './permission.error'

@Injectable()
export class PermissionService {
  constructor(private readonly PermissionRepository: PermissionRepository) {}
  /**
   * Creates a new permission in the system.
   * This method checks if a permission with the same path and HTTP method already exists
   * (including soft-deleted ones). If a duplicate is found, it throws a `PermissionAlreadyExistsException`.
   * Otherwise, it creates a new permission record in the database and returns the sanitized response.
   * @param params - The parameters for creating a permission.
   * @param params.data - The validated permission data (name, description, path, method).
   * @param params.createdById - The ID of the currently authenticated user creating the permission.
   * @returns A Promise that resolves to the created permission without soft-delete fields.
   * @throws PermissionAlreadyExistsException - If a permission with the same path and method already exists.
   * @throws InternalCreatePermissionErrorException - If an unexpected error occurs during creation.
   **/
  async createPermission({
    data,
    createdById,
  }: {
    data: CreatePermissionBodyType
    createdById: number
  }): Promise<PermissionResponseType> {
    try {
      const existingPermission = await this.PermissionRepository.findByPathAndMethod(
        data.path,
        data.method,
        undefined,
        true,
      )

      if (existingPermission) {
        throw PermissionAlreadyExistsException
      }

      const createdPermission = await this.PermissionRepository.create({ data, createdById })

      // Return response without sensitive fields
      return this.mapToResponseType(createdPermission)
    } catch (error) {
      if (isUniqueConstraintPrismaError(error)) {
        throw PermissionAlreadyExistsException
      }
      if (error instanceof ConflictException) {
        throw error
      }
      throw InternalCreatePermissionErrorException
    }
  }
  
  /**
   * Maps a raw permission object from the database into the `PermissionResponseType`.
   * Removes sensitive or unnecessary fields like `deletedAt` and `deletedById`
   * before returning the object to the client.
   * @param permission - The raw permission record from the database.
   * @returns The sanitized permission object for API responses.
   * @example
   * const safePermission = this.mapToResponseType(dbPermission)
   */
  private mapToResponseType(permission: any): PermissionResponseType {
    const { deletedAt = null, deletedById, ...responseData } = permission
    return responseData as PermissionResponseType
  }
}
