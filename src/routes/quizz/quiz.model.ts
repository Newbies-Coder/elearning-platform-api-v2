import { z } from 'zod'
import { PaginationQuerySchema, PaginationResBaseSchema } from 'src/shared/models/pagination.model'


const QuizStatusEnum = z.enum(['Draft', 'Published', 'Archived'])

export const CreateQuizSchema = z
  .object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().nullable().optional(),
    status: QuizStatusEnum.default('Draft'),
  })
  .strict()

export const CreateQuizResSchema = z.object({
  id: z.number(),
  lessonId: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  status: QuizStatusEnum, 
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const UpdateQuizSchema = CreateQuizSchema.partial().strict()
export const UpdateQuizResSchema = CreateQuizResSchema

export const ListQuizResSchema = PaginationResBaseSchema.extend({
  items: z.array(CreateQuizResSchema),
})
export const ListQuizQuerySchema = PaginationQuerySchema


export const QuizPathParamsSchema = z.object({
  courseId: z.coerce.number().int().positive(),
  moduleId: z.coerce.number().int().positive(),
  lessonId: z.coerce.number().int().positive(),
  quizId: z.coerce.number().int().positive().optional(), // optional for create/list
})


export type CreateQuizType = z.infer<typeof CreateQuizSchema>
export type CreateQuizResType = z.infer<typeof CreateQuizResSchema>
export type UpdateQuizType = z.infer<typeof UpdateQuizSchema>
export type UpdateQuizResType = z.infer<typeof UpdateQuizResSchema>
export type ListQuizResType = z.infer<typeof ListQuizResSchema>
export type QuizResType = z.infer<typeof CreateQuizResSchema>
export type QuizPathParamsType = z.infer<typeof QuizPathParamsSchema>