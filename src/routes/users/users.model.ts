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

export type GetUsersResType = z.infer<typeof GetUsersResSchema>
export type UserType = z.infer<typeof UserSchema>
