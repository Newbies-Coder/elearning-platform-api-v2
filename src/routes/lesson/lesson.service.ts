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

  createLessons(userId: number, moduleId: number, payloads: CreateLessonType[]): Promise<CreateLessonResType[]> {
    return this.repo.createLessons(userId, moduleId, payloads)
  }

  updateLesson(userId: number, lessonId: number, payload: UpdateLessonType): Promise<LessonResType> {
    return this.repo.updateLesson(userId, lessonId, payload)
  }

  deleteLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    return this.repo.softDeleteLesson(userId, lessonId)
  }

  restoreLesson(userId: number, lessonId: number): Promise<{ message: string }> {
    return this.repo.restoreLesson(userId, lessonId)
  }

  listLessons(userId: number, moduleId: number, query: PaginationQueryType): Promise<ListLessonsResType> {
    return this.repo.listLessons(userId, moduleId, query)
  }
}
