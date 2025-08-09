import { HTTPMethod } from '@prisma/client'
import { PermissionSchema } from 'src/shared/models/shared-permission.model'
import z from 'zod'

const HTTPMethodSchema = z.enum([
  HTTPMethod.GET,
  HTTPMethod.POST,
  HTTPMethod.PUT,
  HTTPMethod.DELETE,
  HTTPMethod.PATCH,
  HTTPMethod.OPTIONS,
  HTTPMethod.HEAD,
])

// === Permission Response Schema ===
export const PermissionResponseSchema = PermissionSchema.omit({
  deletedAt: true,
})

// === Create Permission Schema ===
export const CreatePermissionBodySchema = PermissionSchema.pick({
  name: true,
  description: true,
  path: true,
  method: true,
}).strict()

export const CreatePermissionResSchema = PermissionResponseSchema
export type HTTPMethodType = (typeof HTTPMethod)[keyof typeof HTTPMethod]
export type PermissionResponseType = z.infer<typeof PermissionResponseSchema>
export type CreatePermissionBodyType = z.infer<typeof CreatePermissionBodySchema>
export type PermissionType = z.infer<typeof PermissionResponseSchema>