import { ZodSerializerDto } from 'nestjs-zod'
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common'
import { PermissionService } from './permission.service'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { CreatePermisionBodyDTO, CreatePermisionResDTO } from './dto/permission.dto'

@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  /**
   * Creates a new permission in the system.
   * This endpoint allows authenticated users to create a new permission record.
   * The permission defines an allowed action (path + HTTP method) that can be assigned to roles.
   * @param body - The DTO containing permission details (name, description, path, method).
   * @param userId - The ID of the currently authenticated user, extracted from the access token.
   * @returns The created permission record.
   **/
  @Auth([AuthTypes.BEARER])
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreatePermisionResDTO)
  async createPermission(@Body() body: CreatePermisionBodyDTO, @ActiveUser('userId') userId: number) {
    return await this.permissionService.createPermission({ data: body, createdById: userId })
  }
}
