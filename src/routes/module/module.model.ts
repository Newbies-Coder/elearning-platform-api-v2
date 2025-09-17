import { z } from 'zod'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { PaginationQuerySchema, PaginationResBaseSchema } from 'src/shared/models/pagination.model'

const MODULE_ERR = ERROR_MESSAGE.VALIDATION.MODULE

export const CreateModuleSchema = z.object({
  title: z
    .string({
      required_error: MODULE_ERR.TITLE_REQUIRED,
      invalid_type_error: MODULE_ERR.TITLE_INVALID,
    })
    .min(1, { message: MODULE_ERR.TITLE_EMPTY })
    .max(255, { message: MODULE_ERR.TITLE_MAX }),

  description: z
      .string({ invalid_type_error: MODULE_ERR.DESCRIPTION_INVALID })
      .nullable()
      .optional(),

  chapterOrder: z.coerce
    .number({ invalid_type_error: MODULE_ERR.CHAPTER_ORDER_INVALID })
    .int()
    .nonnegative()
    .optional(),
}).strict()

export const CreateModuleResSchema = z.object({
  id: z.number(),
  courseId: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  chapterOrder: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const UpdateModuleSchema = CreateModuleSchema.partial().strict()
export const UpdateModuleResSchema = CreateModuleResSchema

export const ListModulesResSchema = PaginationResBaseSchema.extend({
  items: z.array(CreateModuleResSchema),
})

export const ListModulesQuerySchema = PaginationQuerySchema


export type CreateModuleType = z.infer<typeof CreateModuleSchema>
export type CreateModuleResType = z.infer<typeof CreateModuleResSchema>
export type UpdateModuleType = z.infer<typeof UpdateModuleSchema>
export type UpdateModuleResType = z.infer<typeof UpdateModuleResSchema>
export type ModuleResType = z.infer<typeof CreateModuleResSchema>
export type ListModulesResType = z.infer<typeof ListModulesResSchema>
