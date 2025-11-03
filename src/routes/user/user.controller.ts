import { Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe } from '@nestjs/common'
import { UserService } from './user.service'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'
import { PublicProfileResDTO } from './dto/user.dto'
import { PublicProfileResType } from './user.model'
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger'
import { HttpStatusCode } from 'src/shared/swagger/swagger.interface'
import { RESPONSE_MESSAGES } from 'src/shared/constants/swagger.constant'
import { ApiStandardResponses } from 'src/shared/decorator/api-standard-response'

@ApiTags('User')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Auth([AuthTypes.BEARER])
  @Get(':userId/profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get public profile',
    description: 'Retrieve a user’s public profile by userId.',
  })
  @ApiParam({ name: 'userId', type: Number, description: 'User ID' })
  @ZodSerializerDto(PublicProfileResDTO)
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.USER.PUBLIC_PROFILE, PublicProfileResDTO)
  async getPublicProfile(@Param('userId', ParseIntPipe) userId: number) {
    return await this.userService.getPublicProfile(userId)
  }
}
