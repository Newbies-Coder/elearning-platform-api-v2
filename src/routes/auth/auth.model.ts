import { TypeVerifycationCode } from 'src/shared/constants/auth.constant'
import { UserSchema } from 'src/shared/models/shared-user.model.'
import { z } from 'zod'

// === Register schema ===

export const RegisterBodySchema = UserSchema.pick({
  email: true,
  fullname: true,
  password: true,
  phoneNumber: true,
})
  .extend({
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters long')
      .max(100, 'Confirm password must be at most 100 characters long'),
    code: z.string().length(6, 'OTP code must be exactly 6 digits'),
  })
  .strict()
  .superRefine(({ confirmPassword, password }, ctx) => {
    if (confirmPassword !== password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Confirm password does not match password',
        path: ['confirmPassword'],
      })
    }
  })

// === Register Response Schema ===
export const RegisterResSchema = UserSchema.omit({
  password: true,
  totpSecret: true,
})

// === OTP Schema ===
export const VerificationCodeSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email(),
  code: z.string().length(6, 'OTP code must be exactly 6 digits'),
  type: z.enum([TypeVerifycationCode.REGISTER, TypeVerifycationCode.FORGOT_PASSWORD, TypeVerifycationCode.RESET_PASSWORD]),
  expiresAt: z.date(),
  createdAt: z.date(),
})

export const SendOTPBodySchema = VerificationCodeSchema.pick({
  email: true,
  type: true,
}).strict()

// === Login schema ===
export const LoginBodySchema = UserSchema.pick({
  email: true,
  password: true,
}).strict()

export const LoginResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

// === RefreshToken schema ===
export const RefreshTokenBodySchema = z
  .object({
    refreshToken: z.string(),
  })
  .strict()

export const RefreshTokenResSchema = LoginResSchema

// === Device schema ===
export const DeviceSchema = z.object({
  id: z.number(),
  userId: z.number(),
  userAgent: z.string(),
  ip: z.string(),
  lastActive: z.date(),
  createdAt: z.date(),
  isActive: z.boolean(),
})

// === Role schema ===
export const RoleSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  isActive: z.boolean(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
  deletedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

// === RefreshToken schema ===
export const RefreshTokenSchema = z.object({
  token: z.string(),
  userId: z.number().positive(),
  deviceId: z.number().positive(),
  expiresAt: z.date(),
  createdAt: z.date(),
})

// === Forgot Password schema ===
export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
  newPassword: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(100, 'Password must be at most 100 characters long'),
  confirmNewPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters long')
      .max(100, 'Confirm password must be at most 100 characters long'),
  code: z.string().length(6, 'OTP code must be exactly 6 digits')
}).strict().superRefine(({confirmNewPassword, newPassword}, ctx) => {
  if (confirmNewPassword !== newPassword) {
    ctx.addIssue ({
      code: z.ZodIssueCode.custom,
      message: 'confirmNewPassword does not match newPassword',
      path: ['confirmNewPassword']
    })
  }
})

export const ResetPasswordSchema = ForgotPasswordSchema

// === Google Authentication State schema ===
export const AuthStateSchema = DeviceSchema.pick({
  userAgent: true,
  ip: true,
}).strict()

export const OAuthCallbackQuerySchema = z.object({
  code: z.string(),
  state: z.string(),
})

export const UserWithPermissionsDto = UserSchema.pick({
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  roleName: z.string().nullable(),
  permissions: z.array(z.string()),
})


export const LogoutBodySchema = RefreshTokenBodySchema

export type UserWithPermissionsType = z.infer<typeof UserWithPermissionsDto>
export type RegisterBodyType = z.infer<typeof RegisterBodySchema>
export type RegisterResType = z.infer<typeof RegisterResSchema>
export type VerificationCodeType = z.infer<typeof VerificationCodeSchema>
export type SendOTPBodyType = z.infer<typeof SendOTPBodySchema>
export type LoginBodyType = z.infer<typeof LoginBodySchema>
export type LoginResType = z.infer<typeof LoginResSchema>
export type ForgotPasswordType = z.infer<typeof ForgotPasswordSchema>
export type ResetPasswordType = ForgotPasswordType
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type RefreshTokenResType = LoginResType
export type DeviceType = z.infer<typeof DeviceSchema>
export type RoleType = z.infer<typeof RoleSchema>
export type RefreshTokenType = z.infer<typeof RefreshTokenSchema>
export type LogoutBodyType = RefreshTokenBodyType
export type AuthStateType = z.infer<typeof AuthStateSchema>

