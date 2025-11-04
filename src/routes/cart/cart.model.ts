import { z } from 'zod'
import { PaginationQuerySchema, PaginationResBaseSchema } from 'src/shared/models/pagination.model'

// ==================== CONSTANTS ====================
export const CART_MAX_ITEMS = 50

// ==================== INPUT SCHEMAS ====================

// Add item to cart
export const AddCartInputSchema = z
  .object({
    courseId: z.coerce.number().int().positive({ message: 'courseId must be a positive integer' }),
  })
  .strict()

// Remove item path params
export const CartItemPathParamsSchema = z.object({
  courseId: z.coerce.number().int().positive({ message: 'courseId must be a positive integer' }),
})

// List (you can extend later for filters if needed)
export const ListCartQuerySchema = PaginationQuerySchema

// ==================== RESPONSE SCHEMAS ====================

// Minimal course info for cart list (no sensitive fields, no isCorrect, etc.)
export const CartCourseMiniSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  thumbnail: z.string().nullable().optional(),
  // Decimal from Prisma can be serialized as string; allow number|string to be flexible with your global transformer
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

// One cart row
export const CartItemResponseSchema = z.object({
  courseId: z.number().int(),
  addedAt: z.coerce.date(), // createdAt from Cart
  course: CartCourseMiniSchema,
})

// List cart response
export const ListCartResSchema = PaginationResBaseSchema.extend({
  items: z.array(CartItemResponseSchema),
})

// Add item response
export const AddCartResSchema = z.object({
  added: z.boolean().default(true), // true if add to cart
  enrolled: z.boolean().default(false), // true if course free -> auto-enroll
  item: CartItemResponseSchema.optional(), // sometimes enrolled for free so didn't pay for the item
  message: z.string(),
})

// Simple message for remove/clear
export const CartMessageResSchema = z.object({
  message: z.string(),
})

// ==================== TYPES ====================

export type AddCartInputType = z.infer<typeof AddCartInputSchema>
export type CartItemPathParamsType = z.infer<typeof CartItemPathParamsSchema>

export type CartCourseMiniType = z.infer<typeof CartCourseMiniSchema>
export type CartItemResponseType = z.infer<typeof CartItemResponseSchema>

export type ListCartQueryType = z.infer<typeof ListCartQuerySchema>
export type ListCartResType = z.infer<typeof ListCartResSchema>

export type AddCartResType = z.infer<typeof AddCartResSchema>
export type CartMessageResType = z.infer<typeof CartMessageResSchema>

// re-export constant for other layers (service/guard)
export const CART_MAX_ITEMS_CONST = CART_MAX_ITEMS
