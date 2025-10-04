import z from 'zod'

export const HashtagEntitySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  normalizedName: z.string(),
  isDelete: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
})

export const HashtagPublicSchema = HashtagEntitySchema.omit({
  isDelete: true,
  createdById: true,
  updatedById: true,
})

export const CreateHashtagBodySchema = z
  .object({
    name: z
      .string()
      .min(1, { message: 'Hashtag name is required' })
      .max(100, { message: 'Name too long' })
      .refine((val) => val.trim().length > 0, { message: 'Name cannot be blank' }),
  })
  .strict()

export const UpdateHashtagBodySchema = CreateHashtagBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' },
)

export const GetHashtagsResponseSchema = z.object({
  data: z.array(HashtagPublicSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
})

export type HashtagType = z.infer<typeof HashtagEntitySchema>
export type HashtagResponseType = z.infer<typeof HashtagPublicSchema>
export type CreateHashtagBodyType = z.infer<typeof CreateHashtagBodySchema>
export type UpdateHashtagBodyType = z.infer<typeof UpdateHashtagBodySchema>
