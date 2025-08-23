import { Body, Controller, HttpCode, HttpStatus, Param, Post, Put } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  AssignPermissionToRoleDTO,
  AssignPermissionToRoleResDTO,
  AssignRolesToUserResDTO,
  CreateRoleBodyDTO,
  CreateRoleResDTO,
  RoleIdParamDTO,
  UserIdParamDTO,
} from './dto/role.dto'
import { RoleService } from './role.service'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { Auth } from 'src/shared/decorator/auth.decorator'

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
   * Assigns (replaces) a user's single role.
   * Requires Bearer authentication. The `userId` of the currently authenticated user
   * will be recorded as the actor (`updatedById`) who performed the change.
   * @param params - DTO containing the target `userId` from the route path.
   * @param body   - DTO containing the `roleId` to assign to the user.
   * @param userId - ID of the authenticated admin/actor (extracted from the access token).
   * @returns The updated user record including its current role (response serialized by `AssignRolesToUserResDTO`).
   */
  @Auth([AuthTypes.BEARER])
  @Put('users/:userId/roles')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(AssignRolesToUserResDTO)
  async assignRolesToUser(
    @Param() params: UserIdParamDTO,
    @Body() body: RoleIdParamDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return await this.roleService.assignRolesToUser({ id: params.userId, data: body, updatedById: userId })
  }
}
