import { createZodDto } from 'nestjs-zod'
import {
  CreateQuizInputSchema,
  CreateQuizResponseSchema,
  UpdateQuizResSchema,
  ListQuizResSchema,
  ListQuizQuerySchema,
  QuizPathParamsSchema,
} from '../quiz.model'

export class CreateQuizDTO extends createZodDto(CreateQuizInputSchema) {}
export class CreateQuizResDTO extends createZodDto(CreateQuizResponseSchema) {}
export class UpdateQuizDTO extends createZodDto(UpdateQuizResSchema) {}
export class UpdateQuizResDTO extends createZodDto(UpdateQuizResSchema) {}
export class ListQuizResDTO extends createZodDto(ListQuizResSchema) {}
export class ListQuizQueryDTO extends createZodDto(ListQuizQuerySchema) {}
export class QuizPathParamsDTO extends createZodDto(QuizPathParamsSchema) {}