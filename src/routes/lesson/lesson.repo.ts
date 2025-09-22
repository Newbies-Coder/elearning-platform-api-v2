import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { ValidationService } from 'src/shared/services/validation.service'
import { Prisma } from '@prisma/client'
import { LESSON_MESSAGES } from 'src/shared/constants/lesson-message.constant'
import {
  CreateLessonResType,
  CreateLessonType,
  UpdateLessonType,
  LessonResType,
  ListLessonsResType,
} from './lesson.model'
import { PaginationQueryType } from 'src/shared/models/pagination.model'
import {
  DuplicateTitlesException,
  LessonNotFoundOrForbiddenException,
  ModuleNotFoundOrForbiddenException,
} from 'src/shared/constants/lesson-error.constant'
import { LESSON_PUBLIC_SELECT } from 'src/shared/constants/lesson.select'

@Injectable()
export class LessonRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly validation: ValidationService,
  ) {}

  /**
   * Ensures that the given user owns the target module or lesson.
   *
   * - For `module`: verifies the module exists, not deleted, and belongs to the user’s course.
   * - For `lesson`: verifies the lesson exists, not deleted, and belongs to a module owned by the user.
   *
   * @param userId - ID of the authenticated user
   * @param entityId - Target entity ID (moduleId or lessonId)
   * @param entityType - Type of entity to validate ownership for (`module` | `lesson`)
   * @throws ModuleNotFoundOrForbiddenException if the user has no access to the module
   * @throws LessonNotFoundOrForbiddenException if the user has no access to the lesson
   */
  private async assertOwnership(userId: number, entityId: number, entityType: 'module' | 'lesson'): Promise<void> {
    await this.validation.validateUserStatus(userId)

    if (entityType === 'module') {
      const module = await this.prisma.module.findFirst({
        where: {
          id: entityId,
          isDelete: false,
          course: { createdById: userId, isDelete: false },
        },
        select: { id: true },
      })
      if (!module) {
        throw ModuleNotFoundOrForbiddenException
      }
    } else {
      const lesson = await this.prisma.lesson.findFirst({
        where: {
          id: entityId,
          deletedAt: null,
          module: {
            isDelete: false,
            course: { createdById: userId, isDelete: false },
          },
        },
        select: { id: true },
      })
      if (!lesson) {
        throw LessonNotFoundOrForbiddenException
      }
    }
  }

  /**
   * Get the next lesson order number for a module.
   *
   * - Looks up the highest current `lessonOrder` in the module.
   * - Returns that value + 1, or 1 if there are no lessons.
   *
   * @param moduleId - ID of the module
   * @returns Next available lesson order (sequential)
   */
  private async getNextLessonOrder(moduleId: number): Promise<number> {
    const last = await this.prisma.lesson.findFirst({
      where: { chapterId: moduleId, deletedAt: null },
      orderBy: { lessonOrder: 'desc' },
      select: { lessonOrder: true },
    })
    return (last?.lessonOrder ?? 0) + 1
  }

  /**
   * Create one or multiple lessons under a specific module.
   *
   * - Validates user ownership of the module.
   * - Prevents duplicate lesson titles in the same batch.
   * - Automatically calculates lesson order if not provided.
   * - Uses transaction: create lessons → return them sorted by lesson order.
   *
   * @param userId - ID of the authenticated user
   * @param moduleId - ID of the module
   * @param payloads - Array of lesson creation payloads
   * @returns Array of created lessons, typed as `CreateLessonResType[]`
   * @throws DuplicateTitlesException if titles are duplicated in the request
   */
  async createLessons(userId: number, moduleId: number, payloads: CreateLessonType[]): Promise<CreateLessonResType[]> {
    await this.assertOwnership(userId, moduleId, 'module')

    const titles = payloads.map((p) => p.title)
    if (new Set(titles).size !== titles.length) throw DuplicateTitlesException

    let nextOrder = await this.getNextLessonOrder(moduleId)

    // Prepare data for bulk insertion
    const data = payloads.map((p) => {
      const order = p.lessonOrder ?? nextOrder++
      return {
        chapterId: moduleId,
        title: p.title,
        videoUrl: p.videoUrl ?? null,
        documentUrl: p.documentUrl ?? null,
        lessonOrder: order,
        isPreviewable: p.isPreviewable ?? false,
        createdById: userId,
      }
    })

    // Transaction ensures all lessons are created atomically
    try {
      // Transaction to ensure atomic create
      const created = await this.prisma.$transaction(async (tx) => {
        await tx.lesson.createMany({ data })
        return tx.lesson.findMany({
          where: { chapterId: moduleId, title: { in: titles } },
          select: LESSON_PUBLIC_SELECT,
          orderBy: { lessonOrder: 'asc' },
        })
      })
      return created
    } catch (err: any) {
      //  Catch Prisma unique constraint error (duplicate title in DB)
      if (err.code === 'P2002') {
        throw DuplicateTitlesException
      }
      throw err
    }
  }

  /**
   * Update an existing lesson.
   *
   * - Validates ownership of the lesson.
   * - Updates lesson data and sets `updatedById`.
   *
   * @param userId - ID of the authenticated user
   * @param lessonId - ID of the lesson to update
   * @param payload - Lesson update payload
   * @returns Updated lesson, typed as `LessonResType`
   */
  async updateLesson(userId: number, lessonId: number, payload: UpdateLessonType): Promise<LessonResType> {
    await this.assertOwnership(userId, lessonId, 'lesson')

    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { ...payload, updatedById: userId },
      select: LESSON_PUBLIC_SELECT,
    })
  }

  /**
   * Soft delete a lesson (set `deletedAt` instead of removing from DB).
   *
   * - Validates ownership of the lesson.
   * - Sets `deletedAt` and `updatedById`.
   *
   * @param userId - ID of the authenticated user
   * @param lessonId - ID of the lesson to soft delete
   * @returns Message confirming deletion
   * @throws LessonNotFoundOrForbiddenException if lesson not found or no permission
   */
  async softDeleteLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    await this.assertOwnership(userId, lessonId, 'lesson')

    const updated = await this.prisma.lesson.update({
      where: {
        id: lessonId,
        deletedAt: null,
        module: { course: { createdById: userId, isDelete: false } },
      },
      data: { deletedAt: new Date(), updatedById: userId },
    })

    if (!updated) throw LessonNotFoundOrForbiddenException
    return { message: LESSON_MESSAGES.DELETED }
  }

  /**
   * Restore a soft-deleted lesson.
   *
   * - Validates user status (active).
   * - Restores lesson by setting `deletedAt` to null.
   *
   * @param userId - ID of the authenticated user
   * @param lessonId - ID of the lesson to restore
   * @returns Message confirming restoration
   * @throws LessonNotFoundOrForbiddenException if no matching lesson found
   */
  async restoreLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    await this.validation.validateUserStatus(userId)

    const restored = await this.prisma.lesson.updateMany({
      where: {
        id: lessonId,
        deletedAt: { not: null },
        module: { course: { createdById: userId, isDelete: false } },
      },
      data: { deletedAt: null, updatedById: userId },
    })

    if (restored.count === 0) throw LessonNotFoundOrForbiddenException
    return { message: LESSON_MESSAGES.RESTORED }
  }

  /**
   * List lessons of a module with pagination.
   *
   * - Validates ownership of the module.
   * - Fetches lessons with `skip`/`take` pagination.
   * - Uses transaction to return lessons and total count in one query.
   *
   * @param userId - ID of the authenticated user
   * @param moduleId - ID of the module
   * @param query - Pagination parameters (`skip`, `take`)
   * @returns Paginated lessons, typed as `ListLessonsResType`
   */
  async listLessons(userId: number, moduleId: number, query: PaginationQueryType): Promise<ListLessonsResType> {
    await this.assertOwnership(userId, moduleId, 'module')

    const where: Prisma.LessonWhereInput = { chapterId: moduleId, deletedAt: null }

    // Transaction: fetch lessons and count in parallel
    const [lessons, total] = await this.prisma.$transaction([
      this.prisma.lesson.findMany({
        where,
        select: LESSON_PUBLIC_SELECT,
        orderBy: { lessonOrder: 'asc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.lesson.count({ where }),
    ])

    return { items: lessons, total, skip: query.skip, take: query.take }
  }
}
