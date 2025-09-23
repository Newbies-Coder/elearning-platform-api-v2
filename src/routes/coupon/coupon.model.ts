import { CouponDiscount } from 'src/shared/constants/coupon.constant'
import z from 'zod'

export const CouponSchema = z.object({
  id: z.number().int(),
  code: z.string().max(8),
  discountType: z.enum([CouponDiscount.FIXED, CouponDiscount.PERCENTAGE]),
  discountAmount: z.number(),
  maxUses: z.number().int().nullable(),
  perUserLimit: z.number().int().nullable(),
  expirationDate: z.date(),
  isDelete: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable(),
  courseId: z.number().nullable(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
})

export const CouponResponseSchema = CouponSchema.omit({
  isDelete: true,
})

export const GetCouponsResSchema = z.object({
  data: z.array(CouponResponseSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
})

export const CreateCouponBodySchema = CouponSchema.pick({
  code: true,
  discountType: true,
  discountAmount: true,
  maxUses: true,
  perUserLimit: true,
  expirationDate: true,
  courseId: true,
})

export const GetCouponQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  includeDeleted: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
})

export const CreateCouponResSchema = CouponResponseSchema
export const UpdateCouponBodySchema = CreateCouponBodySchema.partial()
export const UpdateCouponResSchema = CouponResponseSchema

export type CouponType = z.infer<typeof CouponSchema>
export type CouponResponseType = z.infer<typeof CouponResponseSchema>
export type GetCouponsResType = z.infer<typeof GetCouponsResSchema>
export type CreateCouponBodyType = z.infer<typeof CreateCouponBodySchema>
export type UpdateCouponBodyType = z.infer<typeof UpdateCouponBodySchema>
