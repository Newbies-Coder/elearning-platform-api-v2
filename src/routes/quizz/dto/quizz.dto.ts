import { createZodDto } from 'nestjs-zod'
import {
  CreateQuizInputSchema,
  CreateQuizResponseSchema,
  UpdateQuizResSchema,
  ListQuizResSchema,
  ListQuizQuerySchema,
  QuizPathParamsSchema,
  QuizQuestionPathParamsSchema,
  UpdateQuizInputSchema,
  CreateQuizAnswerOptionInputSchema,
  UpdateQuizAnswerOptionInputSchema,
  ReorderQuizAnswerOptionInputSchema,
  QuizAnswerOptionResponseSchema,
  ListQuizAnswerOptionQuerySchema,
  ListQuizAnswerOptionResSchema,
  QuizOptionPathParamsSchema,
} from '../quiz.model'
import {
  CreateQuizQuestionInputSchema,
  QuizQuestionResponseSchema,
  UpdateQuizQuestionInputSchema,
  ReorderQuizQuestionInputSchema,
  ListQuizQuestionResSchema,
  ListQuizQuestionQuerySchema,
} from '../quiz.model'
export class CreateQuizDTO extends createZodDto(CreateQuizInputSchema) {}
export class CreateQuizResDTO extends createZodDto(CreateQuizResponseSchema) {}
export class UpdateQuizDTO extends createZodDto(UpdateQuizInputSchema) {}
export class UpdateQuizResDTO extends createZodDto(UpdateQuizResSchema) {}
export class ListQuizResDTO extends createZodDto(ListQuizResSchema) {}
export class ListQuizQueryDTO extends createZodDto(ListQuizQuerySchema) {}
export class QuizPathParamsDTO extends createZodDto(QuizPathParamsSchema) {}

// ========== DTO QuizQuestion ==========
export class CreateQuizQuestionDTO extends createZodDto(CreateQuizQuestionInputSchema) {}
export class QuizQuestionResDTO extends createZodDto(QuizQuestionResponseSchema) {}
export class UpdateQuizQuestionDTO extends createZodDto(UpdateQuizQuestionInputSchema) {}
export class ReorderQuizQuestionDTO extends createZodDto(ReorderQuizQuestionInputSchema) {}
export class ListQuizQuestionResDTO extends createZodDto(ListQuizQuestionResSchema) {}
export class ListQuizQuestionQueryDTO extends createZodDto(ListQuizQuestionQuerySchema) {}
export class QuizQuestionPathParamsDTO extends createZodDto(QuizQuestionPathParamsSchema) {}

// ====================== DTO: QUIZ ANSWER OPTION ======================
export class CreateQuizAnswerOptionDTO extends createZodDto(CreateQuizAnswerOptionInputSchema) {}
export class UpdateQuizAnswerOptionDTO extends createZodDto(UpdateQuizAnswerOptionInputSchema) {}
export class ReorderQuizAnswerOptionDTO extends createZodDto(ReorderQuizAnswerOptionInputSchema) {}

export class QuizAnswerOptionResDTO extends createZodDto(QuizAnswerOptionResponseSchema) {}

export class ListQuizAnswerOptionQueryDTO extends createZodDto(ListQuizAnswerOptionQuerySchema) {}
export class ListQuizAnswerOptionResDTO extends createZodDto(ListQuizAnswerOptionResSchema) {}

export class QuizOptionPathParamsDTO extends createZodDto(QuizOptionPathParamsSchema) {}