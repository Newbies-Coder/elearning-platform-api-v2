import { Injectable } from '@nestjs/common'
import { LessonRepository } from './lesson.repo'
import {
  CreateLessonType,
  CreateLessonResType,
  UpdateLessonType,
  LessonResType,
  ListLessonsResType,
} from './lesson.model'
import { PaginationQueryType } from 'src/shared/models/pagination.model'

@Injectable()
export class LessonService {
  constructor(private readonly repo: LessonRepository) {}

  /**
   * Create one or multiple lessons in a module.
   *
   * - Delegates logic to `LessonRepository.createLessons`.
   * - Handles validation and ordering of lessons internally at repository layer.
   *
   * @param userId - ID of the authenticated user creating lessons
   * @param moduleId - ID of the module where lessons will be created
   * @param payloads - Array of lesson creation payloads (`CreateLessonType[]`)
   * @returns Array of created lessons, typed as `CreateLessonResType[]`
   */
  createLessons(userId: number, moduleId: number, payloads: CreateLessonType[]): Promise<CreateLessonResType[]> {
    return this.repo.createLessons(userId, moduleId, payloads)
  }

  /**
   * Update an existing lesson.
   *
   * - Delegates to `LessonRepository.updateLesson`.
   *
   * @param userId - ID of the authenticated user updating the lesson
   * @param lessonId - ID of the lesson to update
   * @param payload - Lesson update payload (`UpdateLessonType`)
   * @returns Updated lesson, typed as `LessonResType`
   */
  updateLesson(userId: number, lessonId: number, payload: UpdateLessonType): Promise<LessonResType> {
    return this.repo.updateLesson(userId, lessonId, payload)
  }

  /**
   * Soft delete a lesson (sets `deletedAt` instead of removing).
   *
   * - Delegates to `LessonRepository.softDeleteLesson`.
   *
   * @param userId - ID of the authenticated user deleting the lesson
   * @param lessonId - ID of the lesson to delete
   * @returns Confirmation message
   */
  deleteLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    return this.repo.softDeleteLesson(userId, lessonId)
  }

  /**
   * Restore a previously soft-deleted lesson.
   *
   * - Delegates to `LessonRepository.restoreLesson`.
   *
   * @param userId - ID of the authenticated user restoring the lesson
   * @param lessonId - ID of the lesson to restore
   * @returns Confirmation message
   */
  restoreLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    return this.repo.restoreLesson(userId, lessonId)
  }

  /**
   * List lessons of a module with pagination.
   *
   * - Delegates to `LessonRepository.listLessons`.
   *
   * @param userId - ID of the authenticated user fetching lessons
   * @param moduleId - ID of the module whose lessons are being listed
   * @param query - Pagination parameters (`skip`, `take`)
   * @returns Paginated list of lessons, typed as `ListLessonsResType`
   */
  listLessons(userId: number, moduleId: number, query: PaginationQueryType): Promise<ListLessonsResType> {
    return this.repo.listLessons(userId, moduleId, query)
  }
}
