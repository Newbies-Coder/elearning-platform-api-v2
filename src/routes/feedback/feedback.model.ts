import { FeedbackStatus, FeedbackType } from 'src/shared/constants/feedback.constant'
import z from 'zod'

export const FeedbackSchema = z.object({
  id: z.number().int(),
  userId: z.number().int(),
  courseId: z.number().int().nullable().optional(),
  title: z.string(),
  content: z.string(),
  feedbackType: z.nativeEnum(FeedbackType).optional(),
  status: z.nativeEnum(FeedbackStatus).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
})

export const FeedbackPublicSchema = FeedbackSchema.omit({
  deletedAt: true,
  createdById: true,
  updatedById: true,
})

export const CreateFeedbackBodySchema = z
  .object({
    title: z.string().min(1),
    content: z.string().min(1),
    feedbackType: z.nativeEnum(FeedbackType).optional(),
    courseId: z.number().int().nullable().optional(),
  })
  .strict()

export const GetAdminFeedbackQuerySchema = z
  .object({
    status: z.nativeEnum(FeedbackStatus),
    feedbackType: z.nativeEnum(FeedbackType),
    userId: z.coerce.number().int().optional(),
    courseId: z.coerce.number().int().optional(),
    skip: z.coerce.number().int().nonnegative().optional(),
    take: z.coerce.number().int().positive().optional(),
  })
  .strict()

export const GetFeedbacksResponseSchema = z.object({
  data: z.array(FeedbackPublicSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
})

export type FeedbackModelType = z.infer<typeof FeedbackSchema>
export type FeedbackResponseType = z.infer<typeof FeedbackPublicSchema>
export type CreateFeedbackBodyType = z.infer<typeof CreateFeedbackBodySchema>
export type GetAdminFeedbackQueryType = z.infer<typeof GetAdminFeedbackQuerySchema>
