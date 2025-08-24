import { ActionTaken, ViolationType } from 'src/shared/constants/user.constant'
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

export const LockUserBodySchema = z
  .object({
    durationMinutes: z.coerce.number().int().positive().max(525600).optional(),
    until: z.preprocess(coerceUntil, z.date()).optional(),
    reason: z.string().max(500).optional(),
  })
  .refine((v) => !!v.durationMinutes || !!v.until, {
    message: 'Either durationMinutes or until is required',
    path: ['durationMinutes'],
  })

export const CreateUserViolationBodySchema = z
  .object({
    reason: z.string().min(3).max(1000),
    violationType: z.nativeEnum(ViolationType),
    actionTaken: z.nativeEnum(ActionTaken),
    lockDurationDays: z.coerce.number().int().positive().max(365).optional(),
  })
  .refine((v) => v.actionTaken !== ActionTaken.LOCK || typeof v.lockDurationDays === 'number', {
    message: 'lockDurationDays is required when actionTaken is LOCK',
    path: ['lockDurationDays'],
  })

const RoleOfInfoAdminSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
})

export const InfoAdminSchema = z.object({
  id: z.number().int().positive(),
  fullname: z.string(),
  email: z.string().email(),
  role: RoleOfInfoAdminSchema.nullable().optional(),
})

export const CreateUserViolationResSchema = z.object({
  id: z.number().int().positive(),
  reason: z.string(),
  violationType: z.nativeEnum(ViolationType),
  actionTaken: z.nativeEnum(ActionTaken),
  lockDurationDays: z.number().int().positive().optional().nullable(),
  createdAt: z.date(),
  lockExpirationDate: z.date().nullable(),
  createdBy: InfoAdminSchema.nullable().optional(),
}).strict()

export const UserIdParamSchema = z.object({
  userId: z
    .string()
    .transform((v) => parseInt(v, 10))
    .refine((n) => Number.isFinite(n) && n > 0, { message: 'User ID must be a positive integer' }),
})

export const UserLockResSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email().nullable().optional(),
  lockExpirationDate: z.date().nullable(),
  reason: z.string().nullable().optional(),
})

export type CreateUserViolationBodyType = z.infer<typeof CreateUserViolationBodySchema>
export type CreateUserViolationResType = z.infer<typeof CreateUserViolationResSchema>
export type GetUsersResType = z.infer<typeof GetUsersResSchema>
export type UserType = z.infer<typeof UserSchema>
export type LockUserBodyType = z.infer<typeof LockUserBodySchema>
export type UserIdParamType = z.infer<typeof UserIdParamSchema>
export type UserLockResType = z.infer<typeof UserLockResSchema>
