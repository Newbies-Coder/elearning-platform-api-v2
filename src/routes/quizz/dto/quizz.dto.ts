import { createZodDto } from 'nestjs-zod'
import {
  CreateQuizSchema,
  CreateQuizResSchema,
  UpdateQuizSchema,
  UpdateQuizResSchema,
  ListQuizResSchema,
  ListQuizQuerySchema,
  QuizPathParamsSchema,
} from '../quiz.model'

export class CreateQuizDTO extends createZodDto(CreateQuizSchema) {}
export class CreateQuizResDTO extends createZodDto(CreateQuizResSchema) {}
export class UpdateQuizDTO extends createZodDto(UpdateQuizSchema) {}
export class UpdateQuizResDTO extends createZodDto(UpdateQuizResSchema) {}
export class ListQuizResDTO extends createZodDto(ListQuizResSchema) {}
export class ListQuizQueryDTO extends createZodDto(ListQuizQuerySchema) {}
export class QuizPathParamsDTO extends createZodDto(QuizPathParamsSchema) {}