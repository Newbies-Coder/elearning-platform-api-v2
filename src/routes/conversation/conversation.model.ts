import z from 'zod'
import { ConversationType, MessageType, ParticipantRole } from '@prisma/client'

const CONTENT_MAX = 4000

export const ConversationSchema = z.object({
  id: z.number().int(),
  type: z.nativeEnum(ConversationType),
  title: z.string().nullable(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
})

export const CreateConversationBodySchema = z.object({
  type: z.nativeEnum(ConversationType),
  title: z.string().optional(),
  description: z.string().optional(),
  participantIds: z.array(z.number().int()).min(1, 'At least one participant'),
})

export const UpdateConversationBodySchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field must be provided for update' })

export const MessageSchema = z.object({
  id: z.number().int(),
  conversationId: z.number().int(), 
  senderId: z.number().int().nullable(),
  content: z.string(),
  messageType: z.nativeEnum(MessageType),
  attachments: z.any().nullable(),
  replyToMessageId: z.number().int().nullable(),
  editedAt: z.date().nullable(),
  deletedAt: z.date().nullable(),
  deletedById: z.number().nullable(),
  sentAt: z.date(),
})

export const SendMessageBodySchema = z.object({
  content: z.string().min(1).max(CONTENT_MAX),
  messageType: z.nativeEnum(MessageType).default(MessageType.TEXT),
  replyToMessageId: z.number().int().optional(),
  attachments: z.any().optional(),
})

export const ListMessagesQuerySchema = z.object({
  skip: z.coerce.number().int().nonnegative().optional(),
  take: z.coerce.number().int().positive().optional(),
})

export const MarkReadBodySchema = z.object({
  messageId: z.number().int(),
})

export const ReactionBodySchema = z.object({
  emoji: z.string().min(1),
})

export type ConversationResponseType = z.infer<typeof ConversationSchema>
export type CreateConversationBodyType = z.infer<typeof CreateConversationBodySchema>
export type UpdateConversationBodyType = z.infer<typeof UpdateConversationBodySchema>

export type MessageResponseType = z.infer<typeof MessageSchema>
export type SendMessageBodyType = z.infer<typeof SendMessageBodySchema>
