import { Body, Controller, HttpCode, HttpStatus, Param, Post } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  AssignPermissionToRoleDTO,
  AssignPermissionToRoleResDTO,
  CreateRoleBodyDTO,
  CreateRoleResDTO,
  RoleIdParamDTO,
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
}
