import { createZodDto } from 'nestjs-zod'
import {
  CreateLessonSchema,
  CreateLessonResSchema,
  UpdateLessonSchema,
  UpdateLessonResSchema,
  ListLessonsResSchema,
  ListLessonsQuerySchema,
  CreateLessonsSchema,
  AddVideoLinkSchema,
  AddPdfSchema,
} from '../lesson.model'

export class CreateLessonDTO extends createZodDto(CreateLessonSchema) {}
export class CreateLessonResDTO extends createZodDto(CreateLessonResSchema) {}
export class CreateLessonsDTO extends createZodDto(CreateLessonsSchema) {}
export class UpdateLessonDTO extends createZodDto(UpdateLessonSchema) {}
export class UpdateLessonResDTO extends createZodDto(UpdateLessonResSchema) {}

export class ListLessonsResDTO extends createZodDto(ListLessonsResSchema) {}
export class ListLessonsQueryDTO extends createZodDto(ListLessonsQuerySchema) {}
export class AddVideoLinkDTO extends createZodDto(AddVideoLinkSchema) {}
export class AddPdfDTO extends createZodDto(AddPdfSchema) {}