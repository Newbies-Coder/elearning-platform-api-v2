import z from "zod"

export const PublicProfileSchema = z.object({
  id: z.number(),
  username: z.string().nullable(),
  fullname: z.string(),
  avatar: z.string().nullable(),
  email: z.string().nullable(),       
  phoneNumber: z.string().nullable(), 
  status: z.string().optional(),      
  dateOfBirth: z.date().nullable().optional(),
  createdAt: z.date(),

  role: z.object({
    id: z.number(),
    name: z.string(),
  }),

  stats: z.object({
    totalFollowers: z.number(),
    totalCourses: z.number(),
    totalCertificates: z.number(),
  }),
})

export type PublicProfileResType = z.infer<typeof PublicProfileSchema>