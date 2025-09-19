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

  private async getNextLessonOrder(moduleId: number): Promise<number> {
    const last = await this.prisma.lesson.findFirst({
      where: { chapterId: moduleId, deletedAt: null },
      orderBy: { lessonOrder: 'desc' },
      select: { lessonOrder: true },
    })
    return (last?.lessonOrder ?? 0) + 1
  }

  async createLessons(userId: number, moduleId: number, payloads: CreateLessonType[]): Promise<CreateLessonResType[]> {
    await this.assertOwnership(userId, moduleId, 'module')

    const titles = payloads.map((p) => p.title)
    if (new Set(titles).size !== titles.length) throw DuplicateTitlesException

    let nextOrder = await this.getNextLessonOrder(moduleId)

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

    const created = await this.prisma.$transaction(async (tx) => {
      await tx.lesson.createMany({ data })
      return tx.lesson.findMany({
        where: { chapterId: moduleId, title: { in: titles } },
        select: LESSON_PUBLIC_SELECT,
        orderBy: { lessonOrder: 'asc' },
      })
    })

    return created
  }

  async updateLesson(userId: number, lessonId: number, payload: UpdateLessonType): Promise<LessonResType> {
    await this.assertOwnership(userId, lessonId, 'lesson')

    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { ...payload, updatedById: userId },
      select: LESSON_PUBLIC_SELECT,
    })
  }

  async softDeleteLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    await this.assertOwnership(userId, lessonId, 'lesson')

    const updated = await this.prisma.lesson.update({
      where: { id: lessonId },
      data: { deletedAt: new Date(), updatedById: userId },
    })

    if (!updated) throw LessonNotFoundOrForbiddenException
    return { message: LESSON_MESSAGES.DELETED }
  }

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

  async listLessons(userId: number, moduleId: number, query: PaginationQueryType): Promise<ListLessonsResType> {
    await this.assertOwnership(userId, moduleId, 'module')

    const where: Prisma.LessonWhereInput = { chapterId: moduleId, deletedAt: null }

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
