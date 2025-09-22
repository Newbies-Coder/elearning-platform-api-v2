import { Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { Auth } from "src/shared/decorator/auth.decorator";
import { AuthTypes } from "src/shared/constants/auth.constant";
import { ZodSerializerDto } from "nestjs-zod";
import { PublicProfileResDTO } from "./dto/user.dto";
import { PublicProfileResType } from "./user.model";

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Auth([AuthTypes.BEARER]) 
  @Get(':userId/profile')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(PublicProfileResDTO)
  async getPublicProfile(
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return await this.userService.getPublicProfile(userId)
  }
}