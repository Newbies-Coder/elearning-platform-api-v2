import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import {
  ConversationResponseType,
  CreateConversationBodyType,
  MessageResponseType,
  SendMessageBodyType,
  UpdateConversationBodyType,
} from './conversation.model'
import { PAGINATION } from 'src/shared/constants/pagination.constant'
import {
  ConversationNotFoundException,
  MessageNotFoundException,
  UserNotInConversationException,
} from './conversation.error'
import { MessageType, ParticipantRole, Prisma } from '@prisma/client'

const LIST_MESSAGES_SKIP = 0
const LIST_MESSAGES_TAKE = 20
const LIST_MEMBERS_SKIP = 0
const LIST_MEMBERS_TAKE = 50

export const CONVERSATION_DEFAULT_SELECT = {
  id: true,
  type: true,
  title: true,
  description: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  createdById: true,
  updatedById: true,
} as const

export const MESSAGE_DEFAULT_SELECT = {
  id: true,
  conversationId: true,
  senderId: true,
  content: true,
  messageType: true,
  attachments: true,
  replyToMessageId: true,
  editedAt: true,
  deletedAt: true,
  deletedById: true,
  sentAt: true,
} as const

const MEMBER_PUBLIC_SELECT = {
  userId: true,
  role: true,
  joinedAt: true,
  user: { select: { id: true, fullname: true, email: true, avatar: true } },
} as const

@Injectable()
export class ConversationRepository {
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Ensures that a user is a member of a conversation.
   * Throws `UserNotInConversationException` if not a participant.
   *
   * @param conversationId - ID of the conversation
   * @param userId - ID of the user
   * @throws UserNotInConversationException
   */
  async verifyMember(conversationId: number, userId: number): Promise<void> {
    const participant = await this.prismaService.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
      select: { id: true },
    })
    if (!participant) {
      throw UserNotInConversationException
    }
  }

  /**
   * Creates a new conversation and adds all participants.
   *
   * @param data - Conversation creation payload
   * @param createdById - ID of the user creating the conversation
   * @returns Newly created conversation record
   */
  async createConversation(data: CreateConversationBodyType, createdById: number): Promise<ConversationResponseType> {
    const participantIds = new Set([...data.participantIds, createdById])
    return this.prismaService.$transaction(async (tx) => {
      return tx.conversation.create({
        data: {
          type: data.type,
          title: data.title ?? null,
          description: data.description ?? null,
          createdById,
          participants: {
            create: Array.from(participantIds).map((uid) => ({
              userId: uid,
              role: uid === createdById ? ParticipantRole.MODERATOR : ParticipantRole.MEMBER,
            })),
          },
        },
        select: CONVERSATION_DEFAULT_SELECT,
      })
    })
  }

  /**
   * Finds a conversation by its ID.
   * Throws `ConversationNotFoundException` if not found.
   *
   * @param id - ID of the conversation
   * @returns Conversation record
   * @throws ConversationNotFoundException
   */
  async findConversationById(id: number): Promise<ConversationResponseType> {
    const conversation = await this.prismaService.conversation.findUnique({
      where: { id },
      select: CONVERSATION_DEFAULT_SELECT,
    })
    if (!conversation) throw ConversationNotFoundException
    return conversation
  }

  /**
   * Updates an existing conversation with the provided data.
   *
   * @param id - ID of the conversation
   * @param data - Update payload
   * @param updatedById - ID of the user performing the update
   * @returns Updated conversation record
   */
  async updateConversation(id: number, data: UpdateConversationBodyType, updatedById: number) {
    await this.findConversationById(id)
    return this.prismaService.conversation.update({
      where: { id },
      data: { ...data, updatedById },
      select: CONVERSATION_DEFAULT_SELECT,
    })
  }

  /**
   * Retrieves a paginated list of conversations the user participates in.
   *
   * @param userId - ID of the user
   * @param skip - Pagination offset (default: PAGINATION.DEFAULT_SKIP)
   * @param take - Number of items per page (default: PAGINATION.DEFAULT_TAKE)
   * @returns Paginated list of conversations with metadata
   */
  async listConversations(
    userId: number,
    skip: number = PAGINATION.DEFAULT_SKIP,
    take: number = PAGINATION.DEFAULT_TAKE,
  ) {
    const [data, total] = await this.prismaService.$transaction([
      this.prismaService.conversation.findMany({
        where: { participants: { some: { userId } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: CONVERSATION_DEFAULT_SELECT,
      }),
      this.prismaService.conversation.count(),
    ])
    return {
      data,
      pagination: {
        page: Math.floor(skip / take) + 1,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    }
  }

  /**
   * Creates and sends a message within a conversation.
   *
   * @param conversationId - ID of the conversation
   * @param userId - ID of the sender
   * @param body - Message content and metadata
   * @returns Newly created message record
   */
  async sendMessage(conversationId: number, userId: number, body: SendMessageBodyType): Promise<MessageResponseType> {
    await this.verifyMember(conversationId, userId)
    return this.prismaService.message.create({
      data: {
        conversationId,
        senderId: userId,
        content: body.content,
        messageType: body.messageType,
        replyToMessageId: body.replyToMessageId ?? null,
        attachments: body.attachments ?? undefined,
      },
      select: MESSAGE_DEFAULT_SELECT,
    })
  }

  /**
   * Retrieves messages from a conversation with pagination.
   *
   * @param conversationId - ID of the conversation
   * @param userId - ID of the requesting user
   * @param skip - Pagination offset
   * @param take - Number of messages per page
   * @returns Paginated list of messages
   */
  async listMessages(conversationId: number, userId: number, skip: number = 0, take: number = 10) {
    await this.verifyMember(conversationId, userId)
    const where: Prisma.MessageWhereInput = { conversationId, deletedAt: null }
    const [data, total] = await Promise.all([
      this.prismaService.message.findMany({
        where,
        orderBy: { sentAt: 'desc' },
        skip,
        take,
        select: MESSAGE_DEFAULT_SELECT,
      }),
      this.prismaService.message.count({ where }),
    ])
    return {
      data,
      pagination: {
        page: Math.floor(skip / take) + 1,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    }
  }

  /**
   * Finds a message by its ID.
   * Throws `MessageNotFoundException` if the message does not exist.
   *
   * @param id - ID of the message
   * @returns Message record
   * @throws MessageNotFoundException
   */
  async findMessageById(id: number) {
    const mess = await this.prismaService.message.findUnique({ where: { id }, select: MESSAGE_DEFAULT_SELECT })
    if (!mess) throw MessageNotFoundException
    return mess
  }

  /**
   * Marks a message as read by the user.
   * Creates or updates a MessageRead record.
   *
   * @param messageId - ID of the message
   * @param userId - ID of the user
   * @returns The upserted MessageRead record
   */
  async markRead(messageId: number, userId: number) {
    const msg = await this.findMessageById(messageId)
    await this.verifyMember(msg.conversationId, userId)
    return this.prismaService.messageRead.upsert({
      where: { messageId_userId: { messageId, userId } },
      create: { messageId, userId },
      update: { readAt: new Date() },
      include: {
        message: {
          select: { conversationId: true },
        },
      },
    })
  }

  /**
   * Adds a reaction to a message.
   * Creates or updates a MessageReaction record.
   *
   * @param messageId - ID of the message
   * @param userId - ID of the user
   * @param emoji - Emoji string (e.g. '❤️', '👍')
   * @returns The upserted MessageReaction record
   */
  async react(messageId: number, userId: number, emoji: string) {
    const msg = await this.findMessageById(messageId)
    await this.verifyMember(msg.conversationId, userId)
    return this.prismaService.messageReaction.upsert({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
      create: { messageId, userId, emoji },
      update: {},
    })
  }

  /**
   * Removes a reaction from a message.
   *
   * @param messageId - ID of the message
   * @param userId - ID of the user
   * @param emoji - Emoji string to remove
   * @returns The result of the deleteMany operation
   */
  async unreact(messageId: number, userId: number, emoji: string) {
    const msg = await this.findMessageById(messageId)
    await this.verifyMember(msg.conversationId, userId)
    return this.prismaService.messageReaction.deleteMany({
      where: { messageId, userId, emoji },
    })
  }

  private buildMessageSearchWhere(
    conversationId: number,
    options: {
      senderId?: number
      dateFrom?: string
      dateTo?: string
      text?: string
      type?: MessageType
      onlyWithAttachments?: boolean
    },
  ): Prisma.MessageWhereInput {
    const where: Prisma.MessageWhereInput = { conversationId, deletedAt: null }
    if (options.senderId !== undefined) where.senderId = options.senderId
    if (options.type) where.messageType = options.type
    if (options.dateFrom || options.dateTo) {
      where.sentAt = {}
      if (options.dateFrom) where.sentAt.gte = new Date(options.dateFrom)
      if (options.dateTo) where.sentAt.lte = new Date(options.dateTo)
    }
    if (options.text) where.content = { contains: options.text, mode: 'insensitive' }
    if (options.onlyWithAttachments) where.attachments = { not: Prisma.DbNull }
    return where
  }

  /**
   * Search messages within a specific conversation using flexible filters and pagination.
   *
   * @param conversationId - The ID of the conversation to search messages in.
   * @param userId - The ID of the current user; must be a member of the conversation.
   * @param options - Optional search filters and pagination parameters:
   *  - skip, take: Pagination parameters (default values are applied if not provided).
   *  - senderId: Filter messages sent by a specific user.
   *  - dateFrom, dateTo: Filter messages within a date range.
   *  - text: Search messages containing a specific keyword (case-insensitive).
   *  - type: Filter by message type (e.g., TEXT, IMAGE, FILE).
   *  - onlyWithAttachments: When true (default), returns only messages that include media or file attachments.
   *
   * @returns A paginated list of messages matching the given filters, with pagination metadata (page, limit, total, totalPages).
   */
  async searchMessages(
    conversationId: number,
    userId: number,
    options: {
      skip?: number
      take?: number
      senderId?: number
      dateFrom?: string
      dateTo?: string
      text?: string
      type?: MessageType
      onlyWithAttachments?: boolean
    } = {},
  ) {
    await this.verifyMember(conversationId, userId)
    const skip = options.skip ?? LIST_MESSAGES_SKIP
    const take = options.take ?? LIST_MESSAGES_TAKE
    const where = this.buildMessageSearchWhere(conversationId, options)
    const [data, total] = await Promise.all([
      this.prismaService.message.findMany({
        where,
        orderBy: { sentAt: 'desc' },
        skip,
        take,
        select: MESSAGE_DEFAULT_SELECT,
      }),
      this.prismaService.message.count({ where }),
    ])
    return {
      data,
      pagination: {
        page: Math.floor(skip / take) + 1,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    }
  }

  /**
   * Retrieve a paginated list of all participants in a given conversation.
   *
   * @param conversationId - The ID of the conversation whose members will be listed.
   * @param userId - The ID of the authenticated user requesting the data (must be a member of the conversation).
   * @param skip - The number of records to skip for pagination (default: 0).
   * @param take - The maximum number of records to return per page (default: 50).
   *
   * @returns An object containing:
   *  - `data`: Array of participants with user info (id, fullname, email, avatar) and role.
   *  - `pagination`: Metadata with page number, limit, total count, and total pages.
   */
  async listMembers(conversationId: number, userId: number, skip = LIST_MEMBERS_SKIP, take = LIST_MEMBERS_TAKE) {
    await this.verifyMember(conversationId, userId)
    skip = skip ?? LIST_MEMBERS_SKIP
    take = take ?? LIST_MEMBERS_TAKE
    const [data, total] = await Promise.all([
      this.prismaService.conversationParticipant.findMany({
        where: { conversationId },
        orderBy: { joinedAt: 'asc' },
        skip,
        take,
        select: MEMBER_PUBLIC_SELECT,
      }),
      this.prismaService.conversationParticipant.count({ where: { conversationId } }),
    ])
    return {
      data,
      pagination: {
        page: Math.floor(skip / take) + 1,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    }
  }
}
