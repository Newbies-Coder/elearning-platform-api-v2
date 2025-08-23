import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common'
import { UsersService } from './users.service'
import { ZodSerializerDto } from 'nestjs-zod'
import { GetAllUsersResponseDTO, LockUserBodyDTO, UserIdParamDTO, UserLockResDTO } from './dto/users.dto'
import { RequireAdminRole } from 'src/shared/decorator/role.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { Auth } from 'src/shared/decorator/auth.decorator'

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /users
   * Retrieves a list of all users in the system.
   * @returns An array of user objects.
   * @status 200 - Successful response
   */
  @Get()
  @RequireAdminRole()
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(GetAllUsersResponseDTO)
  async getAllUsers() {
    return await this.usersService.getAllUsers()
  }

  /**
   * Locks a user account until a specific time or for a given duration.
   * Requires Bearer authentication. The authenticated admin's `userId`
   * will be saved as `updatedById`.
   * @param params - DTO containing the target `userId` from the route path.
   * @param body   - DTO containing either `durationMinutes` or `until` (ISO), plus optional `reason`.
   * @param userId - ID of the authenticated admin/actor (extracted from the access token).
   * @returns The updated user lock state (serialized by `UserLockResDTO`).
   */
  @Auth([AuthTypes.BEARER])
  @Put(':userId/lock')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(UserLockResDTO)
  async lockUser(@Param() params: UserIdParamDTO, @Body() body: LockUserBodyDTO, @ActiveUser('userId') userId: number) {
    return this.usersService.lockUser({ id: params.userId, body, updatedById: userId })
  }

  /**
   * Unlocks a user account (clears `lockExpirationDate`).
   * Requires Bearer authentication. The authenticated admin's `userId`
   * will be saved as `updatedById`.
   * @param params - DTO containing the target `userId` from the route path.
   * @param userId - ID of the authenticated admin/actor (extracted from the access token).
   * @returns The updated user lock state with `locked=false` (serialized by `UserLockResDTO`).
   */
  @Auth([AuthTypes.BEARER])
  @Put(':userId/unlock')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(UserLockResDTO)
  async unlockUser(@Param() params: UserIdParamDTO, @ActiveUser('userId') userId: number) {
    return this.usersService.unlockUser({ id: params.userId, updatedById: userId })
  }
}
