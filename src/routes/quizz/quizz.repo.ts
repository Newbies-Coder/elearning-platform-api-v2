import { Injectable, Logger } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { ValidationService } from 'src/shared/services/validation.service'
import { Prisma } from '@prisma/client'
import { CreateQuizType, UpdateQuizType, QuizResType, ListQuizResType } from './quiz.model'
import { PaginationQueryType } from 'src/shared/models/pagination.model'
import { LessonNotFoundOrForbiddenException } from 'src/shared/constants/lesson-error.constant'
import { QuizNotFoundOrForbiddenException } from 'src/shared/constants/quiz-error.constant'
import { QUIZ_MESSAGES } from 'src/shared/constants/quiz-message.constant'
import { QUIZ_PUBLIC_SELECT } from 'src/shared/constants/quiz.select'

/**
 * Shared context object for quiz operations.
 * - quizId is optional (not needed for create/list).
 */
export interface QuizContext {
  userId: number
  courseId: number
  moduleId: number
  lessonId: number
  quizId?: number
}

@Injectable()
export class QuizzRepository {
  private readonly logger = new Logger(QuizzRepository.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly validation: ValidationService,
  ) {}

  
  /**
   * Ensures that the given user owns the target entity (lesson or quiz).
   */
  private async assertOwnership(
    ctx: QuizContext,
    entityType: 'lesson' | 'quiz',
  ): Promise<void> {
    const { userId, courseId, moduleId, lessonId, quizId } = ctx
    await this.validation.validateUserStatus(userId)

    if (entityType === 'lesson') {
      const lesson = await this.prisma.lesson.findFirst({
        where: {
          id: lessonId,
          deletedAt: null,
          chapterId: moduleId,
          module: {
            id: moduleId,
            isDelete: false,
            course: { id: courseId, createdById: userId, isDelete: false },
          },
        },
        select: { id: true },
      })
      if (!lesson) throw LessonNotFoundOrForbiddenException
    }

    if (entityType === 'quiz') {
      const quiz = await this.prisma.quizz.findFirst({
        where: {
          id: quizId,
          deletedAt: null,
          lessonId,
          lesson: {
            id: lessonId,
            deletedAt: null,
            chapterId: moduleId,
            module: {
              id: moduleId,
              isDelete: false,
              course: { id: courseId, createdById: userId, isDelete: false },
            },
          },
        },
        select: { id: true },
      })
      if (!quiz) throw QuizNotFoundOrForbiddenException
    }
  }

  /**
   * Creates a new quiz.
   * @param ctx - Quiz context.
   * @param payload - Validated DTO.
   * @returns Created quiz.
   * @example await createQuiz({ userId: 1, lessonId: 10 }, { title: 'New Quiz' });
   */
  async createQuiz(ctx: QuizContext, payload: CreateQuizType): Promise<QuizResType> {
    await this.assertOwnership(ctx, 'lesson')

    return this.prisma.quizz.create({
      data: {
        lessonId: ctx.lessonId,
        title: payload.title,
        description: payload.description ?? null,
        status: payload.status ?? 'Draft',
        createdById: ctx.userId,
      },
      select: QUIZ_PUBLIC_SELECT,
    })
  }

  /**
   * Update an existing quiz.
   */
  async updateQuiz(ctx: QuizContext, payload: UpdateQuizType): Promise<QuizResType> {
    await this.assertOwnership(ctx, 'quiz')

    return this.prisma.quizz.update({
      where: { id: ctx.quizId },
      data: { ...payload, updatedById: ctx.userId },
      select: QUIZ_PUBLIC_SELECT,
    })
  }

  /**
   * Soft delete a quiz (set `deletedAt` instead of removing from DB).
   */
  async softDeleteQuiz(ctx: QuizContext): Promise<{ message: string }> {
    await this.assertOwnership(ctx, 'quiz')

    const updated = await this.prisma.quizz.updateMany({
      where: { id: ctx.quizId, deletedAt: null },
      data: { deletedAt: new Date(), updatedById: ctx.userId },
    })

    if (updated.count === 0) {
      throw QuizNotFoundOrForbiddenException
    }

    return { message: QUIZ_MESSAGES.DELETED }
  }

  /**
   * Restore a soft-deleted quiz (set `deletedAt` to null).
   */
  async restoreQuiz(ctx: QuizContext): Promise<{ message: string }> {
    await this.assertOwnership(ctx, 'quiz')

    const restored = await this.prisma.quizz.updateMany({
      where: { id: ctx.quizId, deletedAt: { not: null } },
      data: { deletedAt: null, updatedById: ctx.userId },
    })

    if (restored.count === 0) {
      throw QuizNotFoundOrForbiddenException
    }

    return { message: QUIZ_MESSAGES.RESTORED }
  }

  /**
   * List quizzes of a lesson with pagination.
   */
  async listQuizzes(ctx: QuizContext, query: PaginationQueryType): Promise<ListQuizResType> {
    await this.assertOwnership(ctx, 'lesson')

    const where: Prisma.QuizzWhereInput = { lessonId: ctx.lessonId, deletedAt: null }

    const [items, total] = await Promise.all([
      this.prisma.quizz.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.take,
        select: QUIZ_PUBLIC_SELECT,
      }),
      this.prisma.quizz.count({ where }),
    ])

    return { items, total, skip: query.skip, take: query.take }
  }
}
