import z from 'zod'

const CategoryBaseSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1, { message: 'Name is required' }),
  description: z.string().nullable(),
  parentCategoryId: z.number().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
})

export const CategorySchema = CategoryBaseSchema
export const CategoryResponseSchema = CategorySchema

export const CreateCategoryBodySchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  parentCategoryId: z.number().nullable().optional(),
})

export const UpdateCategoryBodySchema = CreateCategoryBodySchema.partial()

export const GetCategoriesResSchema = z.object({
  data: z.array(CategoryResponseSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
})

export type CategoryType = z.infer<typeof CategorySchema>
export type CategoryResponseType = z.infer<typeof CategoryResponseSchema>
export type CreateCategoryBodyType = z.infer<typeof CreateCategoryBodySchema>
export type UpdateCategoryBodyType = z.infer<typeof UpdateCategoryBodySchema>
