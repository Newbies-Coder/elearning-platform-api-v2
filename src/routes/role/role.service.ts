import { isUniqueConstraintPrismaError } from 'src/shared/helper'
import { InternalAssignPermissionsToRoleErrorException, InternalCreateRoleErrorException, RoleAlreadyExistsException, RoleNotFoundException } from './role.error'
import { AssignPermissionToRoleType, CreateRoleBodyType, RoleResponseType, RoleWithRelationsType } from './role.model'
import { RoleRepository } from './role.repo'
import { Injectable } from '@nestjs/common'

@Injectable()
export class RoleService {
  constructor(private readonly roleRepository: RoleRepository) {}
  /**
   * Creates a new role in the system.
   * @param params - The parameters required to create a new role.
   * @param params.data - The validated role data (name, description, isActive).
   * @param params.createdById - The ID of the user creating the role.
   * @returns A Promise resolving to the created role in a safe `RoleResponseType` format.
   */
  async createRole({
    data,
    createdById,
  }: {
    data: CreateRoleBodyType
    createdById: number
  }): Promise<RoleResponseType> {
    try {
      const existingRole = await this.roleRepository.findByName(data.name, undefined, true)
      if (existingRole) throw RoleAlreadyExistsException

      const CreateRole = await this.roleRepository.createRole({data, createdById})

      return this.mapToResponseType(CreateRole)
    } catch (error) {
      console.error('CreateRole error:', error);
      if (isUniqueConstraintPrismaError(error)) {
        throw RoleAlreadyExistsException
      }
      if (error === RoleAlreadyExistsException) {
        throw error
      }
      throw InternalCreateRoleErrorException
    }
  }

  /**
   * Maps a role entity to the public `RoleResponseType` format.
   * Removes sensitive or internal fields such as `deletedAt` and `deletedById`.
   * @param role - The raw role entity from the database.
   * @returns The role object formatted for API response.
   */ 
  private mapToResponseType(role: any): RoleResponseType {
    const { deletedAt = null, deletedById, ...responseData } = role
    return responseData as RoleResponseType
  }

  /**
   * Assigns a list of permissions to a role.
   * @param roleId - The ID of the role to assign permissions to.
   * @param body - The request body containing an array of permission IDs.
   * @param body.permissionIds - An array of numeric permission IDs to assign to the role.
   * @returns A Promise resolving to the updated role with its assigned permissions.
   */
  async assignPermissionToRole(roleId: number, body: AssignPermissionToRoleType) : Promise<RoleWithRelationsType> {
    try {
      const existingRole = await this.roleRepository.findOne(roleId)
      if (!existingRole) {
        throw RoleNotFoundException
      }

      const roleWithPermissions = await this.roleRepository.assignPermissionsToRole(
        roleId,
        body.permissionIds,
      )

      return roleWithPermissions
    } catch (error) {
      if (error === RoleNotFoundException) {
        throw error
      }
      throw InternalAssignPermissionsToRoleErrorException
    }
  }
}
