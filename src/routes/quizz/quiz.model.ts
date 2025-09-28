import { z } from 'zod'
import { PaginationQuerySchema, PaginationResBaseSchema } from 'src/shared/models/pagination.model'
// Constants configurable
const TITLE_MIN_LENGTH = 1;
const TITLE_MAX_LENGTH = 255;
const QUIZ_STATUS_VALUES = ['Draft', 'Published', 'Archived'] as const;

export const QuizStatus = z.enum(QUIZ_STATUS_VALUES);

// Input schema with refinements
export const CreateQuizInputSchema = z.object({
  title: z
    .string()
    .min(TITLE_MIN_LENGTH, { message: 'Title is required and must be at least 1 character' })
    .max(TITLE_MAX_LENGTH, { message: `Title must be at most ${TITLE_MAX_LENGTH} characters` })
    .refine((val) => val.trim().length > 0, { message: 'Title cannot be only whitespace' }),
  description: z.string().nullable().optional(),
  status: QuizStatus.default('Draft'),
}).strict();

// Response schema reusing input
export const CreateQuizResponseSchema = CreateQuizInputSchema
  .pick({ title: true, description: true, status: true })
  .extend({
    id: z.number(),
    lessonId: z.number(),
    createdAt: z.date(),
    updatedAt: z.date(),
  });

// Update as partial with refine (e.g., at least one field)
export const UpdateQuizInputSchema = CreateQuizInputSchema.partial().strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' },
);
export const UpdateQuizResSchema = CreateQuizResponseSchema

export const ListQuizResSchema = PaginationResBaseSchema.extend({
  items: z.array(CreateQuizResponseSchema),
})
export const ListQuizQuerySchema = PaginationQuerySchema


// Path params with coerce and optional
export const QuizPathParamsSchema = z.object({
  courseId: z.coerce.number().int().positive({ message: 'Course ID must be positive integer' }),
  moduleId: z.coerce.number().int().positive({ message: 'Module ID must be positive integer' }),
  lessonId: z.coerce.number().int().positive({ message: 'Lesson ID must be positive integer' }),
  quizId: z.coerce.number().int().positive({ message: 'Quiz ID must be positive integer' }).optional(),
});


export type CreateQuizType = z.infer<typeof CreateQuizInputSchema>
export type CreateQuizResType = z.infer<typeof CreateQuizResponseSchema>
export type UpdateQuizType = z.infer<typeof UpdateQuizResSchema>
export type UpdateQuizResType = z.infer<typeof UpdateQuizResSchema>
export type ListQuizResType = z.infer<typeof ListQuizResSchema>
export type QuizResType = z.infer<typeof CreateQuizResponseSchema>
export type QuizPathParamsType = z.infer<typeof QuizPathParamsSchema>