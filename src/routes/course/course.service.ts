import { BadRequestException, Injectable } from '@nestjs/common'
import { CourseRepository } from './course.repo'
import { CreateCourseType, CreateCourseResType, UpdateCourseType, UpdateCourseResType } from './course.model'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { MESSAGES } from 'src/shared/constants/succes-message.constant'
import { CourseAlreadyDeletedException, CourseNotDeletedException } from 'src/shared/constants/course-error.constant'
@Injectable()
export class CourseService {
  constructor(private readonly courseRepository: CourseRepository) {}
  /**
   * Validates business rules before creating a course.
   * - Ensures the user has no more than 5 draft courses.
   * - Checks if the course title is unique for the user.
   *
   * @param userId - ID of the user creating the course
   * @param title - Title of the course to validate
   * @throws BadRequestException if validation fails
   */
  private async validateBusinessRules(userId: number, title: string): Promise<void> {
    const draftCount = await this.courseRepository.countDraftCoursesByUser(userId)
    if (draftCount >= 5) {
      throw new BadRequestException(ERROR_MESSAGE.COURSE.DRAFT_LIMIT_REACHED)
    }

    const titleExists = await this.courseRepository.isTitleTaken(title, userId)
    if (titleExists) {
      throw new BadRequestException(ERROR_MESSAGE.COURSE.TITLE_ALREADY_EXISTS)
    }
  }
  /**
   * Creates a new course for the authenticated user.
   *
   * @param userId - The ID of the authenticated user.
   * @param body - The course creation payload including title, description, categoryId, hashtagIds, etc.
   * @returns The newly created course's ID and status.
   *
   * @throws {BadRequestException} If:
   * - The user has exceeded the draft course limit.
   * - The course title already exists for this user.
   * - The provided category or hashtag IDs are invalid.
   */
  async createCourse(userId: number, body: CreateCourseType): Promise<CreateCourseResType> {
    // Validate business rules before creating the course
    await this.validateBusinessRules(userId, body.title)
    // Validate category and hashtags
    return await this.courseRepository.createCourse(userId, body)
  }
  /**
   * Updates an existing course.
   *
   * @param userId - ID of the user updating the course
   * @param courseId - ID of the course to update
   * @param body - Course update payload including title, description, categoryId, hashtagIds, etc.
   * @returns The updated course data.
   *
   * @throws {BadRequestException} If:
   * - The provided category or hashtag IDs are invalid.
   */
  async updateCourse(userId: number, courseId: number, body: UpdateCourseType): Promise<UpdateCourseResType> {
    return this.courseRepository.updateCourse(courseId, userId, body)
  }

  /**
   * Soft-delete a course owned by the given user.
   *
   * @param userId - ID of the user performing the delete.
   * @param courseId - ID of the course to soft delete.
   * @returns An object containing a success message.
   *
   * @throws CourseAlreadyDeletedException - If the course is not found, not owned by the user, or already deleted.
   */
  async deleteCourse(userId: number, courseId: number) {
    await this.courseRepository.softDeleteCourse(courseId, userId)
    return { message: MESSAGES.COURSE.DELETED }
  }

  /**
   * Restore a previously soft-deleted course owned by the given user.
   *
   * @param userId - ID of the user performing the restore.
   * @param courseId - ID of the course to restore.
   * @returns An object containing a success message.
   *
   * @throws BadRequestException - If the course is not found, not owned by the user, or not deleted.
   */
  async restoreCourse(userId: number, courseId: number): Promise<{ message: string }> {
    await this.courseRepository.restoreCourse(courseId, userId)
    return { message: MESSAGES.COURSE.RESTORED }
  }
}
