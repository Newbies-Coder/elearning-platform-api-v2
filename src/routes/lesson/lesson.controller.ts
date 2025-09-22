import { Auth } from 'src/shared/decorator/auth.decorator'
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { LessonService } from './lesson.service'
import { RequireSellerRole } from 'src/shared/decorator/role.decorator'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  CreateLessonDTO,
  CreateLessonResDTO,
  CreateLessonsDTO,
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

    /**
   * API endpoint to create one or multiple lessons in a module.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Returns HTTP 201 (Created) on success.
   * - The response is serialized using `CreateLessonResDTO`.
   *
   * @param userId - ID of the authenticated user creating the lessons (injected via `@ActiveUser` decorator)
   * @param moduleId - ID of the module to which the lessons belong (from route parameter)
   * @param body - Lesson creation payload validated by `CreateLessonsDTO`
   * @returns The created lessons data, typed as `CreateLessonResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreateLessonResDTO)
  createLesson(
    @ActiveUser('userId') userId: number,
    @Param('moduleId', ParseIntPipe) moduleId: number,
    @Body() body: CreateLessonsDTO,
  ) {
    return this.service.createLessons(userId, moduleId, body.lessons)
  }

  /**
   * API endpoint to update an existing lesson.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only.
   * - Returns HTTP 200 (OK) on success.
   * - The response is serialized using `UpdateLessonResDTO`.
   *
   * @param lessonId - ID of the lesson to update (from route parameter)
   * @param userId - ID of the authenticated user performing the update
   * @param body - Lesson update payload validated by `UpdateLessonDTO`
   * @returns The updated lesson data, typed as `UpdateLessonResDTO`
   */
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

  /**
   * API endpoint to soft delete a lesson.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only.
   * - Returns HTTP 200 (OK) on success with a confirmation message.
   *
   * @param lessonId - ID of the lesson to delete (from route parameter)
   * @param userId - ID of the authenticated user performing the delete
   * @returns A message response confirming deletion
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  deleteLesson(@Param('id', ParseIntPipe) lessonId: number, @ActiveUser('userId') userId: number) {
    return this.service.deleteLesson(userId, lessonId)
  }

  /**
   * API endpoint to restore a previously deleted lesson.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only.
   * - Returns HTTP 200 (OK) on success with a confirmation message.
   *
   * @param lessonId - ID of the lesson to restore (from route parameter)
   * @param userId - ID of the authenticated user performing the restore
   * @returns A message response confirming restoration
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Patch(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  restoreLesson(@Param('id', ParseIntPipe) lessonId: number, @ActiveUser('userId') userId: number) {
    return this.service.restoreLesson(userId, lessonId)
  }

  /**
   * API endpoint to list lessons of a module with optional filters/pagination.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only.
   * - Returns HTTP 200 (OK) on success.
   * - The response is serialized using `ListLessonsResDTO`.
   *
   * @param moduleId - ID of the module whose lessons are being retrieved
   * @param userId - ID of the authenticated user performing the query
   * @param query - Optional query parameters validated by `ListLessonsQueryDTO`
   * @returns A paginated list of lessons, typed as `ListLessonsResDTO`
   */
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
