import { coerceUntil } from 'src/shared/helper'
import { UserSchema } from 'src/shared/models/shared-user.model.'
import z from 'zod'

// === Base User Schema ===
export const GetUsersResSchema = z.object({
  data: z.array(
    UserSchema.omit({
      deletedAt: true,
    }),
  ),
  totalItems: z.number(),
})

export const LockUserBodySchema = z.object({
  durationMinutes: z.coerce.number().int().positive().max(525600).optional(), 
  until: z.preprocess(coerceUntil, z.date()).optional(),
  reason: z.string().max(500).optional(),
}).refine((v) => !!v.durationMinutes || !!v.until, {
  message: 'Either durationMinutes or until is required',
  path: ['durationMinutes'],
})

export const UserIdParamSchema = z.object({
  userId: z.string().transform((v) => parseInt(v, 10))
    .refine((n) => Number.isFinite(n) && n > 0, { message: 'User ID must be a positive integer' }),
})

export const UserLockResSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email().nullable().optional(),
  lockExpirationDate: z.date().nullable(),
  reason: z.string().nullable().optional(),
})

export type GetUsersResType = z.infer<typeof GetUsersResSchema>
export type UserType = z.infer<typeof UserSchema>
export type LockUserBodyType = z.infer<typeof LockUserBodySchema>
export type UserIdParamType = z.infer<typeof UserIdParamSchema>
export type UserLockResType = z.infer<typeof UserLockResSchema>
