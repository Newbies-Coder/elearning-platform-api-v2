import { Injectable } from '@nestjs/common'
import { QuizzRepository, QuizContext } from './quizz.repo'
import { CreateQuizType, UpdateQuizType, QuizResType, ListQuizResType } from './quiz.model'
import { PaginationQueryType } from 'src/shared/models/pagination.model'

@Injectable()
export class QuizzService {
  constructor(private readonly repo: QuizzRepository) {}

  /**
   * Create a new quiz under a lesson.
   *
   * - Delegates logic to `QuizzRepository.createQuiz`.
   * - Validates ownership and inserts the new quiz.
   *
   * @param ctx - Quiz context (userId, courseId, moduleId, lessonId)
   * @param payload - Quiz creation payload (`CreateQuizType`)
   * @returns The created quiz entity, typed as `QuizResType`
   */
  createQuiz(ctx: QuizContext, payload: CreateQuizType): Promise<QuizResType> {
    return this.repo.createQuiz(ctx, payload)
  }

  /**
   * Update an existing quiz.
   *
   * - Delegates to `QuizzRepository.updateQuiz`.
   *
   * @param ctx - Quiz context (userId, courseId, moduleId, lessonId, quizId)
   * @param payload - Quiz update payload (`UpdateQuizType`)
   * @returns The updated quiz entity, typed as `QuizResType`
   */
  updateQuiz(ctx: QuizContext, payload: UpdateQuizType): Promise<QuizResType> {
    return this.repo.updateQuiz(ctx, payload)
  }

  /**
   * Soft delete a quiz.
   *
   * - Delegates to `QuizzRepository.softDeleteQuiz`.
   *
   * @param ctx - Quiz context (userId, courseId, moduleId, lessonId, quizId)
   * @returns Confirmation message object
   */
  deleteQuiz(ctx: QuizContext): Promise<{ message: string }> {
    return this.repo.softDeleteQuiz(ctx)
  }

  /**
   * Restore a soft-deleted quiz.
   *
   * - Delegates to `QuizzRepository.restoreQuiz`.
   *
   * @param ctx - Quiz context (userId, courseId, moduleId, lessonId, quizId)
   * @returns Confirmation message object
   */
  restoreQuiz(ctx: QuizContext): Promise<{ message: string }> {
    return this.repo.restoreQuiz(ctx)
  }

  /**
   * List quizzes of a lesson with pagination.
   *
   * - Delegates to `QuizzRepository.listQuizzes`.
   *
   * @param ctx - Quiz context (userId, courseId, moduleId, lessonId)
   * @param query - Pagination params (`skip`, `take`)
   * @returns Paginated quizzes, typed as `ListQuizResType`
   */
  listQuizzes(ctx: QuizContext, query: PaginationQueryType): Promise<ListQuizResType> {
    return this.repo.listQuizzes(ctx, query) // before return this.repo.listQuizzes(userId, courseId, moduleId, lessonId, query)
  }
}
