import { BadRequestException, Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { CourseStatus, Prisma } from '@prisma/client'
import { CreateCourseType, CreateCourseResType, UpdateCourseType, UpdateCourseResType } from './course.model'
import { ID_SELECT } from 'src/shared/constants/auth.constant'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { buildCourseData, buildUpdateCourseData, diagnoseCourseFailure } from 'src/shared/helper/course.helper'
import { ValidationService } from 'src/shared/services/validation.service'
import { CourseBasicInfo } from 'src/shared/@types/course.type'
import { COURSE_BASIC_SELECT } from 'src/shared/constants/constants'
const idSelect = { id: true }
@Injectable()
export class CourseRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly validation: ValidationService,
  ) {}

  private async validateActorForCourseMutation(userId: number): Promise<void> {
    await this.validation.validateUserStatus(userId)
  }
  /**
   * Validates course input data (user status, category, hashtags).
   * @param userId - ID of the user.
   * @param body - Course creation or update data.
   * @throws BadRequestException if validation fails.
   */
  private async validateCourseInput(userId: number, body: CreateCourseType | UpdateCourseType): Promise<void> {
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException('Course data cannot be empty')
    }

    await this.validation.validateUserStatus(userId)

    const { categoryId, hashtagIds = [], title } = body

    if (categoryId && !(await this.checkCategoryExists(categoryId))) {
      throw new BadRequestException(ERROR_MESSAGE.VALIDATION.CATEGORY.NOT_FOUND)
    }

    if (hashtagIds.length > 0) {
      const missingHashtags = await this.findMissingHashtagIds(hashtagIds)
      if (missingHashtags.length > 0) {
        throw new BadRequestException(ERROR_MESSAGE.VALIDATION.HASHTAG.NOT_FOUND)
      }
    }

    if (title && (await this.isTitleTaken(title, userId))) {
      throw new BadRequestException(ERROR_MESSAGE.COURSE.TITLE_ALREADY_EXISTS)
    }
  }

  /**
   * Count how many draft (pending) courses a user currently has.
   *
   * @param userId - ID of the user
   * @returns The number of draft courses created by the user
   */
  async countDraftCoursesByUser(userId: number, status: CourseStatus = CourseStatus.Pending): Promise<number> {
    return this.prismaService.course.count({
      where: { createdById: userId, status },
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
    const course = await this.prismaService.course.findFirst({
      where: { title, createdById: userId },
      select: idSelect,
    })
    return !!course
  }

  /**
   * Verifies if a category exists by ID.
   * @param categoryId - ID of the category.
   * @returns True if the category exists, false otherwise.
   */
  async checkCategoryExists(categoryId: number): Promise<boolean> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId },
      select: idSelect,
    })
    return !!category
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
   * Creates a new course with validated category and hashtags.
   * @param userId - ID of the user creating the course.
   * @param body - Course creation data.
   * @returns Created course's ID and status.
   * @throws BadRequestException if validation fails.
   */
  async createCourse(userId: number, body: CreateCourseType): Promise<CreateCourseResType> {
    await this.validateCourseInput(userId, body)
    const { hashtagIds = [], categoryId, ...rest } = body

    const data = buildCourseData(userId, rest, categoryId, hashtagIds)

    return this.prismaService.course.create({
      data,
      select: { id: true, status: true },
    })
  }
  /**
   * Finds a course by ID and verifies ownership.
   * @param courseId - ID of the course.
   * @param userId - ID of the user.
   * @returns Course object or null if not found or not owned.
   */
  async findCourseByIdAndOwner(courseId: number, userId: number): Promise<any> {
    return this.prismaService.course.findFirst({
      where: { id: courseId, createdById: userId },
      select: { id: true, status: true, createdById: true },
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
    const course = await this.findCourseByIdAndOwner(courseId, userId)
    if (!course) {
      throw new BadRequestException(ERROR_MESSAGE.COURSE.NOT_FOUND_OR_FORBIDDEN)
    }
    // Validate user status
    await this.validateCourseInput(userId, body)
    const { hashtagIds = [], categoryId, ...rest } = body

    const data = buildUpdateCourseData(userId, rest, categoryId, hashtagIds)

    return this.prismaService.course.update({
      where: { id: courseId },
      data,
      select: { id: true, status: true, updatedAt: true },
    })
  }
  /**
   * Finds an active (not soft-deleted) course by ID and owner.
   * @param courseId - The ID of the course
   * @param userId - The ID of the user who owns the course
   * @returns The course basic info
   * @throws NotFoundException if the course is not found or not active
   * @example
   * await findCourseByIdAndOwnerActive(1, 100);
   */
  async findCourseByIdAndOwnerActive(courseId: number, userId: number): Promise<CourseBasicInfo | null> {
    return this.prismaService.course.findFirst({
      where: { id: courseId, createdById: userId, isDelete: false },
      select: COURSE_BASIC_SELECT,
    })
  }

  /**
   * Soft-deletes a course by marking it as deleted and setting deletedAt.
   * @param courseId - The ID of the course
   * @param userId - The ID of the user who owns the course
   * @returns The updated course basic info
   * @throws NotFoundException if the course is not found or already deleted
   * @throws UnauthorizedException if the user is not allowed to mutate the course
   * @example
   * await softDeleteCourse(1, 100);
   */
  async softDeleteCourse(courseId: number, userId: number): Promise<CourseBasicInfo> {
    // Ensure user is active & allowed to mutate course
    await this.validateActorForCourseMutation(userId)

    return this.prismaService.$transaction(async (tx) => {
      // Update only if course matches all conditions
      const updated = await tx.course.updateMany({
        where: { id: courseId, createdById: userId, isDelete: false, status: CourseStatus.Pending },
        data: { isDelete: true, deletedAt: new Date(), status: CourseStatus.Pending },
      })

      // If no rows updated → diagnose reason and throw a specific exception
      if (updated.count === 0) {
        await diagnoseCourseFailure(tx, courseId, userId, 'softDelete')
      }

      // Return the updated course basic info
      return tx.course.findUniqueOrThrow({ where: { id: courseId }, select: COURSE_BASIC_SELECT })
    })
  }

  /**
   * Restores a soft-deleted course by clearing isDelete and deletedAt.
   * @param courseId - The ID of the course
   * @param userId - The ID of the user who owns the course
   * @returns The restored course basic info
   * @throws NotFoundException if the course is not found or not soft-deleted
   * @throws UnauthorizedException if the user is not allowed to mutate the course
   */
  async restoreCourse(courseId: number, userId: number): Promise<CourseBasicInfo> {
    // Ensure user is active & allowed to mutate course
    await this.validateActorForCourseMutation(userId)

    return this.prismaService.$transaction(async (tx) => {
      // Update only if course is soft-deleted
      const updated = await tx.course.updateMany({
        where: { id: courseId, createdById: userId, isDelete: true },
        data: { isDelete: false, deletedAt: null },
      })

      if (updated.count === 0) {
        await diagnoseCourseFailure(tx, courseId, userId, 'restore')
      }
      // Return the restored course basic info
      return tx.course.findUniqueOrThrow({
        where: { id: courseId },
        select: COURSE_BASIC_SELECT,
      })
    })
  }
}
