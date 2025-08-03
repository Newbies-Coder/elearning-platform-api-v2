import { BadRequestException, Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { CourseStatus } from '@prisma/client'
import { CreateCourseType, CreateCourseResType, UpdateCourseType, UpdateCourseResType } from './course.model'
import { ID_SELECT } from 'src/shared/constants/auth.constant'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { buildCourseData, buildUpdateCourseData } from 'src/shared/helper/course.helper'
import { ValidationService } from 'src/shared/services/validation.service'

@Injectable()
export class CourseRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly validation: ValidationService,
  ) {}

  /**
   * Count how many draft (pending) courses a user currently has.
   *
   * @param userId - ID of the user
   * @returns The number of draft courses created by the user
   */
  async countDraftCoursesByUser(userId: number): Promise<number> {
    return await this.prismaService.course.count({
      where: {
        createdById: userId,
        status: CourseStatus.Pending,
      },
    })
  }

  /**
   * Check whether a given course title has already been used by the same user.
   *
   * @param title - The course title to check
   * @param userId - ID of the user creating the course
   * @returns `true` if the title is already taken, otherwise `false`
   */
  async isTitleTaken(title: string, userId: number): Promise<boolean> {
    const existing = await this.prismaService.course.findFirst({
      where: { title, createdById: userId },
      select: ID_SELECT,
    })
    return Boolean(existing)
  }

  /**
   * Verify whether a category with the given ID exists.
   *
   * @param categoryId - ID of the category
   * @returns `true` if the category exists, otherwise `false`
   */
  async checkCategoryExists(categoryId: number): Promise<boolean> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId },
      select: ID_SELECT,
    })
    return Boolean(category)
  }

  /**
   * Given a list of hashtag IDs, returns the ones that are missing from the database.
   *
   * @param hashtagIds - Array of hashtag IDs to check
   * @returns Array of hashtag IDs that do not exist in the database
   */
  async findMissingHashtagIds(hashtagIds: number[]): Promise<number[]> {
    const found = await this.prismaService.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: ID_SELECT,
    })

    const foundIds = new Set(found.map((h) => h.id))
    return hashtagIds.filter((id) => !foundIds.has(id))
  }

  /**
   * Create a new course with optional category and hashtags.
   *
   * Validates that the category and hashtags exist before creation.
   *
   * @param userId - ID of the user creating the course
   * @param body - The course creation payload
   * @returns Object containing the newly created course's ID and status
   *
   * @throws BadRequestException if category or hashtags are invalid
   */
  async createCourse(userId: number, body: CreateCourseType): Promise<CreateCourseResType> {
    const { hashtagIds = [], categoryId, ...rest } = body

    // Validate user status
    await this.validation.validateUserStatus(userId)

    // Validate category and hashtags
    if (categoryId) {
      await this.validation.validateCategoryExists(categoryId)
    }

    if (hashtagIds.length > 0) {
      await this.validation.validateHashtagIdsExist(hashtagIds)
    }

    const data = buildCourseData(userId, rest, categoryId, hashtagIds)

    return this.prismaService.course.create({
      data,
      select: { id: true, status: true },
    })
  }
  /**
   * Find a course by ID and verify ownership.
   *
   * @param courseId - ID of the course
   * @param userId - ID of the current user
   * @returns The course object if found, otherwise null
   */
  async findOwnedCourse(courseId: number, userId: number) {
    return this.prismaService.course.findFirst({
      where: {
        id: courseId,
        createdById: userId,
      },
    })
  }
  /**
   * Update an existing course with new data.
   *
   * Validates that the category and hashtags exist before updating.
   *
   * @param courseId - ID of the course to update
   * @param userId - ID of the user updating the course
   * @param body - The course update payload
   * @returns Object containing the updated course's ID, status, and updatedAt timestamp
   *
   * @throws BadRequestException if category or hashtags are invalid
   */
  async updateCourse(courseId: number, userId: number, body: UpdateCourseType): Promise<UpdateCourseResType> {
    const course = await this.findOwnedCourse(courseId, userId)
    if (!course) {
      throw new BadRequestException(ERROR_MESSAGE.COURSE.NOT_FOUND_OR_FORBIDDEN)
    }
    // Validate user status
    await this.validation.validateUserStatus(userId)
    const { hashtagIds = [], categoryId, ...rest } = body

    if (categoryId) {
      await this.validation.validateCategoryExists(categoryId)
    }

    if (hashtagIds.length > 0) {
      await this.validation.validateHashtagIdsExist(hashtagIds)
    }

    const data = buildUpdateCourseData(userId, rest, categoryId, hashtagIds)

    const updatedCourse = await this.prismaService.course.update({
      where: { id: courseId },
      data,
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    })

    return updatedCourse
  }
}
