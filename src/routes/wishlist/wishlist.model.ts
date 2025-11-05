import { z } from 'zod'
import { PaginationQuerySchema, PaginationResBaseSchema } from 'src/shared/models/pagination.model'

// ==================== CONSTANTS ====================
export const WISHLIST_MAX_ITEMS = 50

// ==================== INPUT SCHEMAS ====================

// Add item to wishlist
export const AddWishlistInputSchema = z
  .object({
    courseId: z.coerce.number().int().positive({ message: 'courseId must be a positive integer' }),
  })
  .strict()

// Remove item path params
export const WishlistItemPathParamsSchema = z.object({
  courseId: z.coerce.number().int().positive({ message: 'courseId must be a positive integer' }),
})

// List (giống Cart, có thể mở rộng filter sau)
export const ListWishlistQuerySchema = PaginationQuerySchema

// ==================== RESPONSE SCHEMAS ====================

// Minimal course info for wishlist (giữ đúng shape như Cart để tái dùng select)
export const WishlistCourseMiniSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  thumbnail: z.string().nullable().optional(),
  // cho phép number|string để linh hoạt với Decimal transformer
  price: z.union([z.number(), z.string()]),
  isFree: z.boolean(),
  category: z
    .object({
      id: z.number().int(),
      name: z.string(),
    })
    .nullable()
    .optional(),
  teacher: z
    .object({
      id: z.number().int(),
      fullname: z.string().optional(),
      username: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
})

// One wishlist row
export const WishlistItemResponseSchema = z.object({
  courseId: z.number().int(),
  addedAt: z.coerce.date(), // createdAt from Wishlist
  course: WishlistCourseMiniSchema,
})

// List wishlist response
export const ListWishlistResSchema = PaginationResBaseSchema.extend({
  items: z.array(WishlistItemResponseSchema),
})

// Add item response (Wishlist không có khái niệm auto-enroll như Cart)
export const AddWishlistResSchema = z.object({
  added: z.boolean().default(true),
  item: WishlistItemResponseSchema.optional(),
  message: z.string(),
})

// Simple message for remove/clear
export const WishlistMessageResSchema = z.object({
  message: z.string(),
})

// ==================== TYPES ====================

export type AddWishlistInputType = z.infer<typeof AddWishlistInputSchema>
export type WishlistItemPathParamsType = z.infer<typeof WishlistItemPathParamsSchema>

export type WishlistCourseMiniType = z.infer<typeof WishlistCourseMiniSchema>
export type WishlistItemResponseType = z.infer<typeof WishlistItemResponseSchema>

export type ListWishlistQueryType = z.infer<typeof ListWishlistQuerySchema>
export type ListWishlistResType = z.infer<typeof ListWishlistResSchema>

export type AddWishlistResType = z.infer<typeof AddWishlistResSchema>
export type WishlistMessageResType = z.infer<typeof WishlistMessageResSchema>


export const WISHLIST_MAX_ITEMS_CONST = WISHLIST_MAX_ITEMS
