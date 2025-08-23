import { isUniqueConstraintPrismaError } from 'src/shared/helper'
import {
  InternalAssignPermissionsToRoleErrorException,
  InternalAssignRolesToUserErrorException,
  InternalCreateRoleErrorException,
  RoleAlreadyExistsException,
  RoleNotFoundException,
  UserNotFoundException,
} from './role.error'
import {
  AssignPermissionToRoleType,
  AssignRolesToUserBodyType,
  CreateRoleBodyType,
  RoleResponseType,
  RoleWithRelationsType,
  UserWithRolesResType,
} from './role.model'
import { RoleRepository } from './role.repo'
import { HttpException, Injectable } from '@nestjs/common'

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

      const CreateRole = await this.roleRepository.createRole({ data, createdById })

      return this.mapToResponseType(CreateRole)
    } catch (error) {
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
  async assignPermissionToRole(roleId: number, body: AssignPermissionToRoleType): Promise<RoleWithRelationsType> {
    try {
      const existingRole = await this.roleRepository.findOne(roleId)
      if (!existingRole) {
        throw RoleNotFoundException
      }

      const roleWithPermissions = await this.roleRepository.assignPermissionsToRole(roleId, body.permissionIds)

      return roleWithPermissions
    } catch (error) {
      if (error === RoleNotFoundException) {
        throw error
      }
      throw InternalAssignPermissionsToRoleErrorException
    }
  }

  /**
   * Replace a user's **single role** with the provided `roleId` (direct REPLACE).
   * @param params
   * @param {number} params.id                    The user ID to update.
   * @param {AssignRolesToUserBodyType} params.data  Body containing the target `roleId`.
   * @param {number} params.updatedById           The admin/actor ID performing the change.
   * @returns {Promise<UserWithRolesResType>} The updated user with its current role.
   * @throws {UserNotFoundException} If the user does not exist or was soft-deleted.
   * @throws {RoleNotFoundException} If the given `roleId` does not exist.
   * @throws {InternalAssignRolesToUserErrorException} For any unexpected errors
   */
  async assignRolesToUser({
    id,
    data,
    updatedById,
  }: {
    id: number
    data: AssignRolesToUserBodyType
    updatedById: number
  }): Promise<UserWithRolesResType> {
    try {
      const existingUser = await this.roleRepository.findUserById(id)
      if (!existingUser) throw UserNotFoundException

      const existingRole = await this.roleRepository.findRoleById(data.roleId)
      if (!existingRole) throw RoleNotFoundException

      const updated = await this.roleRepository.setRolesForUser({ id, data, updatedById })

      return updated
    } catch (error) {
      if (error instanceof HttpException) throw error
      throw InternalAssignRolesToUserErrorException
    }
  }
}
