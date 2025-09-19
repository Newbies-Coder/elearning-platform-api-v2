import { Auth } from 'src/shared/decorator/auth.decorator'
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { LessonService } from './lesson.service'
import { RequireSellerRole } from 'src/shared/decorator/role.decorator'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  CreateLessonDTO,
  CreateLessonResDTO,
  ListLessonsQueryDTO,
  ListLessonsResDTO,
  UpdateLessonDTO,
  UpdateLessonResDTO,
} from './dto/lesson.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { MessageResDTO } from 'src/shared/dto/response.dto'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'

@Controller('course/:courseId/builder/modules/:moduleId/lessons')
export class LessonController {
  constructor(private readonly service: LessonService) {}

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreateLessonResDTO)
  createLesson(
    @ActiveUser('userId') userId: number,
    @Param('moduleId', ParseIntPipe) moduleId: number,
    @Body() body: CreateLessonDTO[],
  ) {
    return this.service.createLessons(userId, moduleId, body)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(UpdateLessonResDTO)
  updateLesson(
    @Param('id', ParseIntPipe) lessonId: number,
    @ActiveUser('userId') userId: number,
    @Body() body: UpdateLessonDTO,
  ) {
    return this.service.updateLesson(userId, lessonId, body)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  deleteLesson(@Param('id', ParseIntPipe) lessonId: number, @ActiveUser('userId') userId: number) {
    return this.service.deleteLesson(userId, lessonId)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Patch(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  restoreLesson(@Param('id', ParseIntPipe) lessonId: number, @ActiveUser('userId') userId: number) {
    return this.service.restoreLesson(userId, lessonId)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(ListLessonsResDTO)
  listLessons(
    @Param('moduleId', ParseIntPipe) moduleId: number,
    @ActiveUser('userId') userId: number,
    @Query() query: ListLessonsQueryDTO,
  ) {
    return this.service.listLessons(userId, moduleId, query)
  }
}
