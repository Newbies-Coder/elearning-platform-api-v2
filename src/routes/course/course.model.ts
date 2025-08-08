import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { z } from 'zod'
const COURSE_ERR = ERROR_MESSAGE.VALIDATION.COURSE
export const CreateCourseSchema = z
  .object({
    title: z
      .string({
        required_error: COURSE_ERR.TITLE_REQUIRED,
        invalid_type_error: COURSE_ERR.TITLE_REQUIRED,
      })
      .min(1, { message: COURSE_ERR.TITLE_EMPTY })
      .max(255, { message: COURSE_ERR.TITLE_MAX }),

    description: z.string({ invalid_type_error: COURSE_ERR.DESCRIPTION_INVALID }).optional(),

    thumbnail: z
      .string({ invalid_type_error: COURSE_ERR.THUMBNAIL_INVALID })
      .url({ message: COURSE_ERR.THUMBNAIL_INVALID })
      .optional(),

    categoryId: z
      .number({ invalid_type_error: COURSE_ERR.CATEGORY_ID_INVALID })
      .int({ message: COURSE_ERR.CATEGORY_ID_INVALID })
      .optional(),

    price: z.coerce
      .number({ invalid_type_error: COURSE_ERR.PRICE_INVALID })
      .nonnegative({ message: COURSE_ERR.PRICE_NONNEGATIVE }),

    hashtagIds: z
      .array(
        z
          .number({
            invalid_type_error: COURSE_ERR.HASHTAG_IDS_INVALID,
          })
          .int({ message: COURSE_ERR.HASHTAG_IDS_INVALID }),
        {
          invalid_type_error: COURSE_ERR.HASHTAG_IDS_INVALID,
        },
      )
      .optional(),

    isFree: z.boolean({ invalid_type_error: COURSE_ERR.ISFREE_INVALID }).optional(),

    isFeatured: z.boolean({ invalid_type_error: COURSE_ERR.ISFEATURED_INVALID }).optional(),

    isPreorder: z.boolean({ invalid_type_error: COURSE_ERR.ISPREORDER_INVALID }).optional(),

    previewDescription: z.string({ invalid_type_error: COURSE_ERR.PREVIEW_DESCRIPTION_INVALID }).optional(),
  })
  .strict()

export const CreateCourseResSchema = z.object({
  id: z.number(),
  status: z.string(),
})
export const UpdateCourseSchema = CreateCourseSchema.partial().strict()

export const UpdateCourseResSchema = z.object({
  id: z.number(),
  status: z.string(),
  updatedAt: z.date(),
})


export type CreateCourseType = z.infer<typeof CreateCourseSchema>
export type CreateCourseResType = z.infer<typeof CreateCourseResSchema>
export type UpdateCourseType = z.infer<typeof UpdateCourseSchema>
export type UpdateCourseResType = z.infer<typeof UpdateCourseResSchema>
