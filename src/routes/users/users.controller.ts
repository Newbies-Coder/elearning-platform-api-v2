import { Controller, Get, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { ZodSerializerDto } from 'nestjs-zod';
import { GetAllUsersResponseDTO } from './dto/users.dto';
import { PermissionGuard } from 'src/shared/guards/permission.guard';
import { Permissions } from 'src/shared/decorator/permissions.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /users
   * Retrieves a list of all users in the system.
   *
   * @returns An array of user objects.
   * @status 200 - Successful response
   */
  @UseGuards(PermissionGuard)
  @Permissions('admin.read')
  @Get()
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(GetAllUsersResponseDTO)
  async getAllUsers() {
    return await this.usersService.getAllUsers()
  }
}
