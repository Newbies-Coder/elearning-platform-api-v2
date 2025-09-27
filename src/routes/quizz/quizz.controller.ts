import { Auth } from 'src/shared/decorator/auth.decorator'
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common'
import { QuizzService } from './quizz.service'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import {
  CreateQuizDTO,
  CreateQuizResDTO,
  UpdateQuizDTO,
  UpdateQuizResDTO,
  ListQuizQueryDTO,
  ListQuizResDTO,
  QuizPathParamsDTO,
} from './dto/quizz.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { MessageResDTO } from 'src/shared/dto/response.dto'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'
import { QuizContext } from './quizz.repo'

@Controller('course/:courseId/builder/modules/:moduleId/lessons/:lessonId/quizzes')
export class QuizzController {
  constructor(private readonly service: QuizzService) {}
 // use context để gom param tránh DRy
  /**
   * API endpoint to create a quiz for a given lesson.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Returns HTTP 201 (Created) on success.
   * - The response is serialized using `CreateQuizResDTO`.
   *
   * @param userId - ID of the authenticated user creating the quiz
   * @param params - Path parameters including `courseId`, `moduleId`, `lessonId`
   * @param body - Quiz creation payload validated by `CreateQuizDTO`
   * @returns The created quiz, typed as `CreateQuizResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreateQuizResDTO)
  createQuiz(@ActiveUser('userId') userId: number, @Param() params: QuizPathParamsDTO, @Body() body: CreateQuizDTO) {
    const ctx: QuizContext = { userId, ...params }
    return this.service.createQuiz(ctx, body)
  }

  /**
   * API endpoint to update an existing quiz.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Returns HTTP 200 (OK) on success.
   * - The response is serialized using `UpdateQuizResDTO`.
   *
   * @param userId - ID of the authenticated user updating the quiz
   * @param params - Path parameters including `courseId`, `moduleId`, `lessonId`, `quizId`
   * @param body - Quiz update payload validated by `UpdateQuizDTO`
   * @returns The updated quiz, typed as `UpdateQuizResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Patch(':quizId')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(UpdateQuizResDTO)
  updateQuiz(@ActiveUser('userId') userId: number, @Param() params: QuizPathParamsDTO, @Body() body: UpdateQuizDTO) {
    const ctx: QuizContext = { userId, ...params }
    return this.service.updateQuiz(ctx, body)
  }

  /**
   * API endpoint to soft delete a quiz.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Performs a soft delete by setting `deletedAt` instead of removing from DB.
   * - Returns HTTP 200 (OK) on success with a confirmation message.
   *
   * @param userId - ID of the authenticated user deleting the quiz
   * @param params - Path parameters including `courseId`, `moduleId`, `lessonId`, `quizId`
   * @returns A confirmation message, typed as `MessageResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Delete(':quizId')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  deleteQuiz(@ActiveUser('userId') userId: number, @Param() params: QuizPathParamsDTO) {
    const ctx: QuizContext = { userId, ...params }
    return this.service.deleteQuiz(ctx)
  }

  /**
   * API endpoint to restore a soft-deleted quiz.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Restores quiz by setting `deletedAt` to null.
   * - Returns HTTP 200 (OK) on success with a confirmation message.
   *
   * @param userId - ID of the authenticated user restoring the quiz
   * @param params - Path parameters including `courseId`, `moduleId`, `lessonId`, `quizId`
   * @returns A confirmation message, typed as `MessageResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Patch(':quizId/restore')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  restoreQuiz(@ActiveUser('userId') userId: number, @Param() params: QuizPathParamsDTO) {
    const ctx: QuizContext = { userId, ...params }
    return this.service.restoreQuiz(ctx)
  }

  /**
   * API endpoint to list quizzes of a lesson with pagination.
   *
   * - Requires authentication via Bearer token or API Key (OR condition).
   * - Supports `skip`/`take` pagination via query parameters.
   * - Returns HTTP 200 (OK) on success.
   * - The response is serialized using `ListQuizResDTO`.
   *
   * @param userId - ID of the authenticated user fetching quizzes
   * @param params - Path parameters including `courseId`, `moduleId`, `lessonId`
   * @param query - Pagination query validated by `ListQuizQueryDTO`
   * @returns A paginated list of quizzes, typed as `ListQuizResDTO`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(ListQuizResDTO)
  listQuizzes(@ActiveUser('userId') userId: number, @Param() params: QuizPathParamsDTO, @Query() query: ListQuizQueryDTO) {
    const ctx: QuizContext = { userId, ...params }
    return this.service.listQuizzes(ctx, query)  // before return this.service.listQuizzes(userId, courseId, moduleId, lessonId, query)
  }
}
