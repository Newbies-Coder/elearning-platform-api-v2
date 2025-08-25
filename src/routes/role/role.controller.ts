import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Patch, Delete, Query } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  AssignPermissionToRoleDTO,
  AssignPermissionToRoleResDTO,
  CreateRoleBodyDTO,
  CreateRoleResDTO,
  RoleIdParamDTO,
  UpdateRoleBodyDTO,
} from './dto/role.dto'
import { RoleService } from './role.service'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { MessageResDTO } from '../auth/dto/auth.dto'
import { RequireAdminRole, RequireSellerRole } from 'src/shared/decorator/role.decorator'
import { parseSkipTake } from 'src/shared/utils/pagination.util'

@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}
  /**
   * Creates a new role in the system.
   * Requires Bearer authentication. The `userId` of the currently authenticated user
   * will be set as the creator of the role.
   * @param body - The DTO containing role details (name, description, isActive).
   * @param userId - The ID of the currently authenticated user (extracted from access token).
   * @returns The created role record without soft-delete fields.
   */
  @Auth([AuthTypes.BEARER])
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreateRoleResDTO)
  async createRole(@Body() body: CreateRoleBodyDTO, @ActiveUser('userId') userId: number) {
    return await this.roleService.createRole({ data: body, createdById: userId })
  }

  /**
   * Assigns a list of permissions to an existing role.
   * Requires Bearer authentication. The specified role will have its permissions
   * replaced with the provided list (`set` behavior).
   * @param params - Object containing `roleId` as a path parameter.
   * @param body - The DTO containing an array of permission IDs to assign.
   * @returns The updated role with its assigned permissions.
   */
  @Auth([AuthTypes.BEARER])
  @Post(':roleId/permissions')
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(AssignPermissionToRoleResDTO)
  async assignPermissionToRole(@Param() params: RoleIdParamDTO, @Body() body: AssignPermissionToRoleDTO) {
    return await this.roleService.assignPermissionToRole(params.roleId, body)
  }
  /**
   * Retrieves a list of all roles in the system.
   * Requires Bearer or API Key authentication with Admin role.
   * @returns An array of roles.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Get()
  @HttpCode(HttpStatus.OK)
  async listRoles(@ActiveUser('userId') userId: number, @Query('skip') skip?: string, @Query('take') take?: string,) {
    const { skip: parsedSkip, take: parsedTake } = parseSkipTake(skip, take)
    return this.roleService.listRoles(parsedSkip, parsedTake)
  }

  /**
   * Retrieves details of a specific role by its ID.
   * Requires Bearer or API Key authentication with Admin role.
   * @param params - Object containing `roleId` as a path parameter.
   * @returns The role details if found.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Get(':roleId')
  @HttpCode(HttpStatus.OK)
  async getRole(@Param() params: RoleIdParamDTO) {
    return await this.roleService.getRoleById(params.roleId)
  }

  /**
   * Updates an existing role by its ID.
   * Requires Bearer or API Key authentication with Admin role.
   * @param params - Object containing `roleId` as a path parameter.
   * @param body - Partial DTO containing fields to update (name, description, isActive).
   * @returns The updated role record.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Patch(':roleId')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(CreateRoleResDTO)
  async updateRole(@Param() params: RoleIdParamDTO, @Body() body: UpdateRoleBodyDTO) {
    return await this.roleService.updateRole(params.roleId, body)
  }

  /**
   * Soft deletes an existing role by its ID (marks as deleted but keeps record).
   * Requires Bearer or API Key authentication with Admin role.
   * @param params - Object containing `roleId` as a path parameter.
   * @returns A message indicating successful deletion.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Delete(':roleId')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  async deleteRole(@Param() params: RoleIdParamDTO) {
    return await this.roleService.softDeleteRole(params.roleId)
  }

  /**
   * Restores a previously soft-deleted role by its ID.
   * Requires Bearer or API Key authentication with Admin role.
   * @param params - Object containing `roleId` as a path parameter.
   * @returns A message indicating successful restoration.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Patch(':roleId/restore')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  async restoreRole(@Param() params: RoleIdParamDTO) {
    return await this.roleService.restoreRole(params.roleId)
  }
}
