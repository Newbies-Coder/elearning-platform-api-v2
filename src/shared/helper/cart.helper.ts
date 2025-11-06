import { Cart, Course, Teacher, User } from '@prisma/client'
import { CartCourseMiniType, CartItemResponseType } from 'src/routes/cart/cart.model'

/**
 * Prisma SELECT object for minimal course data when joined with Cart.
 * Shared between repository and helper functions.
 */
export const COURSE_MINI_SELECT = {
  id: true,
  title: true,
  thumbnail: true,
  price: true,
  isFree: true,
  status: true,
  deletedAt: true,
  isDelete: true,
  category: { select: { id: true, name: true } },
  teacher: { select: { id: true, user: { select: { fullname: true, username: true } } } },
} as const

/**
 * Internal type representing a course with joined relations
 * according to COURSE_MINI_SELECT.
 */
type CourseWithJoins = Course & {
  category: { id: number; name: string } | null
  teacher: (Teacher & { user: Pick<User, 'fullname' | 'username'> | null }) | null
}

/**
 * Converts price to display string, handles Decimal safely.
 * @param v - Price value (number/string/Decimal).
 * @returns String price.
 * @example toDisplayPrice(new Decimal(10.5)) -> '10.5'
 */
export function toDisplayPrice(v: number | string | { toString: () => string }): string {
  if (typeof v === 'number') return v.toString()
  if (typeof v === 'string') return v
  if (typeof v.toString === 'function') return v.toString()
  throw new Error('Invalid price type')
}

/**
 * Map a course entity (selected via COURSE_MINI_SELECT)
 * into the minimal course representation used in cart responses.
 *
 * @param c - The course entity with joined relations
 * @returns Simplified course info suitable for cart display
 */
export function mapCourseToMini(c: CourseWithJoins): CartCourseMiniType {
  return {
    id: c.id,
    title: c.title,
    thumbnail: c.thumbnail ?? null,
    price: toDisplayPrice(c.price),
    isFree: c.isFree,
    category: c.category ? { id: c.category.id, name: c.category.name } : null,
    teacher: c.teacher
      ? {
          id: c.teacher.id,
          fullname: c.teacher.user?.fullname ?? undefined,
          username: c.teacher.user?.username ?? null,
        }
      : null,
  }
}

/**
 * Type representing a single cart row including its joined course data.
 * Used as input to the cart item mapper.
 */
export type CartRowForMap = {
  courseId: number
  createdAt: Date
  course: {
    id: number
    title: string
    thumbnail: string | null
    price: unknown
    isFree: boolean
    category: { id: number; name: string } | null
    teacher: { id: number; user: { fullname: string | null; username: string | null } | null } | null
  }
}

/**
 * Map a single cart row (with course join) into a CartItemResponseType.
 *
 * @param row - Cart row including related course data
 * @returns Normalized cart item response
 */
export function mapCartRowToItem(row: CartRowForMap): CartItemResponseType {
  return {
    courseId: row.courseId,
    addedAt: row.createdAt,
    course: mapCourseToMini(row.course as any),
  }
}
