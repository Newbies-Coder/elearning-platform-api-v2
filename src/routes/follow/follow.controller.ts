import { Controller, Post, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { FollowService } from './follow.service';
import { FollowResDTO, TeacherIdParamDTO } from './dto/follow.dto';
import { Auth } from 'src/shared/decorator/auth.decorator';
import { AuthTypes } from 'src/shared/constants/auth.constant';
import { ZodSerializerDto } from 'nestjs-zod';
import { ActiveUser } from 'src/shared/decorator/active-user.decorator';

@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  @Auth([AuthTypes.BEARER])
  @Post('teachers/:teacherId/follow')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(FollowResDTO)
  async follow(
    @Param() params: TeacherIdParamDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.followService.followTeacher(params.teacherId, userId)
  }
}
