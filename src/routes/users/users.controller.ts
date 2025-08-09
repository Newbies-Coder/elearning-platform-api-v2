import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';
import { ZodSerializerDto } from 'nestjs-zod';
import { GetAllUsersResponseDTO } from './dto/users.dto';
import { RequireAdminRole } from 'src/shared/decorator/role.decorator';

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
}
