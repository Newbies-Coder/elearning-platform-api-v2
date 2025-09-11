import { CourseStatus } from '@prisma/client'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { z } from 'zod'
const COURSE_ERR = ERROR_MESSAGE.VALIDATION.COURSE
export const CourseStatusEnum = z.nativeEnum(CourseStatus)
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
// ADD: Response detail for a course
export const GetCourseResSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable().optional(),
  thumbnail: z.string().url().nullable().optional(),
  categoryId: z.number().nullable().optional(),
  price: z.number(),
  isFree: z.boolean(),
  isFeatured: z.boolean(),
  isPreorder: z.boolean(),
  hasPreview: z.boolean(),
  previewDescription: z.string().nullable().optional(),
  status: CourseStatusEnum,
  createdAt: z.date(),
  updatedAt: z.date(),
})

// ADD: Query + Response for list
export const ListCourseQuerySchema = z.object({
  skip: z.coerce.number().int().nonnegative().default(0),
  take: z.coerce.number().int().positive().max(100).default(10),
  status: CourseStatusEnum.optional(),
  categoryId: z.coerce.number().int().positive().optional(),
})

export const ListCourseResSchema = z.object({
  items: z.array(GetCourseResSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  take: z.number().int().positive(),
})

// ADD: update status
export const UpdateCourseStatusSchema = z.object({
  status: CourseStatusEnum,
})
export const UpdateCourseStatusResSchema = z.object({
  id: z.number(),
  status: CourseStatusEnum,
  updatedAt: z.date(),
})

// ADD: Builder summary
export const BuilderModuleSchema = z.object({
  id: z.number(),
  title: z.string(),
  chapterOrder: z.number().int(),
})
export const BuilderLessonSchema = z.object({
  id: z.number(),
  title: z.string(),
  videoUrl: z.string().nullable().optional(),
  documentUrl: z.string().nullable().optional(),
  lessonOrder: z.number().int(),
  isPreviewable: z.boolean(),
  chapterId: z.number(),
})
export const CourseBuilderResSchema = z.object({
  course: GetCourseResSchema,
  moduleCount: z.number(),
  lessonCount: z.number(),
})




export type CreateCourseType = z.infer<typeof CreateCourseSchema>
export type CreateCourseResType = z.infer<typeof CreateCourseResSchema>
export type UpdateCourseType = z.infer<typeof UpdateCourseSchema>
export type UpdateCourseResType = z.infer<typeof UpdateCourseResSchema>
export type GetCourseResType = z.infer<typeof GetCourseResSchema>
export type ListCourseQueryType = z.infer<typeof ListCourseQuerySchema>
export type ListCourseResType = z.infer<typeof ListCourseResSchema>
export type UpdateCourseStatusType = z.infer<typeof UpdateCourseStatusSchema>
export type UpdateCourseStatusResType = z.infer<typeof UpdateCourseStatusResSchema>
export type CourseBuilderResType = z.infer<typeof CourseBuilderResSchema>
