import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common'
import { ConversationService } from './conversation.service'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'
import {
  ConversationResDTO,
  CreateConversationDTO,
  ListMessagesQueryDTO,
  MessageResDTO,
  ReactionDTO,
  SendMessageDTO,
  UpdateConversationDTO,
} from './dto/conversation.dto'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { parseSkipTake } from 'src/shared/utils/pagination.util'
import { HttpStatusCode } from 'src/shared/swagger/swagger.interface'
import { RESPONSE_MESSAGES } from 'src/shared/constants/swagger.constant'
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiBody } from '@nestjs/swagger'
import { ApiStandardResponses } from 'src/shared/decorator/api-standard-response'

@ApiTags('Conversation')
@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  /**
   * Create a new conversation (either private or group).
   *
   * @route POST /conversations
   * @body CreateConversationDTO - Contains type (PRIVATE/GROUP), title, description, and participantIds.
   * @auth Requires a valid bearer access token.
   * @returns ConversationResDTO - The newly created conversation.
   */
  @Post()
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create conversation',
    description: 'Create a new conversation (private or group) with participants.',
  })
  @ApiBody({ type: CreateConversationDTO })
  @ZodSerializerDto(ConversationResDTO)
  @ApiStandardResponses(HttpStatusCode.CREATED, RESPONSE_MESSAGES.CONVERSATION.CREATED, ConversationResDTO)
  create(@Body() body: CreateConversationDTO, @ActiveUser('userId') userId: number) {
    return this.conversationService.createConversation(body, userId)
  }

  /**
   * Update conversation information such as title, description, or active state.
   *
   * @route PATCH /conversations/:id
   * @param id - The ID of the conversation.
   * @body UpdateConversationDTO - Fields to be updated.
   * @auth Requires a valid bearer access token.
   * @returns ConversationResDTO - The updated conversation information.
   */
  @Patch(':id')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update conversation',
    description: 'Update conversation title, description, or status.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Conversation ID' })
  @ApiBody({ type: UpdateConversationDTO })
  @ZodSerializerDto(ConversationResDTO)
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.UPDATED, ConversationResDTO)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateConversationDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.conversationService.updateConversation(id, body, userId)
  }

  /**
   * Retrieve all conversations the authenticated user participates in.
   *
   * @route GET /conversations
   * @query skip, take - Pagination parameters.
   * @auth Requires a valid bearer access token.
   * @returns A paginated list of conversations.
   */
  @Get()
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'List conversations',
    description: 'Retrieve all conversations the user participates in.',
  })
  @ApiQuery({ name: 'skip', required: false, type: Number, description: 'Records to skip' })
  @ApiQuery({ name: 'take', required: false, type: Number, description: 'Records to take' })
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.LIST, ConversationResDTO)
  listConversations(@ActiveUser('userId') userId: number, @Query('skip') skip?: string, @Query('take') take?: string) {
    const { skip: s, take: t } = parseSkipTake(skip, take)
    return this.conversationService.listConversations(userId, s, t)
  }

  /**
   * Send a new message in a specific conversation.
   *
   * @route POST /conversations/:id/messages
   * @param id - The ID of the conversation.
   * @body SendMessageDTO - Message content and messageType (TEXT, IMAGE, FILE, etc.).
   * @auth Requires a valid bearer access token.
   * @returns MessageResDTO - The created message.
   */
  @Post(':id/messages')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Send message',
    description: 'Send a message inside a specific conversation.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Conversation ID' })
  @ApiBody({ type: SendMessageDTO })
  @ZodSerializerDto(MessageResDTO)
  @ApiStandardResponses(HttpStatusCode.CREATED, RESPONSE_MESSAGES.CONVERSATION.MESSAGE_SENT, MessageResDTO)
  @ZodSerializerDto(MessageResDTO)
  sendMessage(
    @Param('id', ParseIntPipe) conversationId: number,
    @Body() body: SendMessageDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.conversationService.sendMessage(conversationId, userId, body)
  }

  /**
   * Retrieve all messages within a specific conversation.
   *
   * @route GET /conversations/:conversationId/messages
   * @param conversationId - The ID of the conversation.
   * @query skip, take - Pagination parameters.
   * @auth Requires a valid bearer access token.
   * @returns A paginated list of messages from the conversation.
   */
  @Get(':conversationId/messages')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'List messages',
    description: 'Retrieve paginated messages in a specific conversation.',
  })
  @ApiParam({ name: 'conversationId', type: Number, description: 'Conversation ID' })
  @ApiQuery({ name: 'skip', required: false, type: Number, description: 'Records to skip' })
  @ApiQuery({ name: 'take', required: false, type: Number, description: 'Records to take' })
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.MESSAGES_LIST, MessageResDTO)
  listMessages(
    @Param('conversationId', ParseIntPipe) conversationId: number,
    @ActiveUser('userId') userId: number,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const { skip: s, take: t } = parseSkipTake(skip, take)
    return this.conversationService.listMessages(conversationId, userId, s, t)
  }

  /**
   * Add a reaction (emoji) to a message.
   *
   * @route POST /conversations/messages/:messageId/reactions
   * @param messageId - The ID of the message.
   * @body ReactionDTO - Contains the emoji to react with (e.g., 👍, ❤️, 🔥).
   * @auth Requires a valid bearer access token.
   * @returns Information about the added reaction.
   */
  @Post('messages/:messageId/reactions')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Add reaction',
    description: 'Add a reaction (emoji) to a specific message.',
  })
  @ApiParam({ name: 'messageId', type: Number, description: 'Message ID' })
  @ApiBody({ type: ReactionDTO })
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.REACTED)
  react(
    @Param('messageId', ParseIntPipe) messageId: number,
    @Body() body: ReactionDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.conversationService.react(messageId, userId, body.emoji)
  }

  /**
   * Remove a previously added reaction from a message.
   *
   * @route DELETE /conversations/messages/:messageId/reactions
   * @param messageId - The ID of the message.
   * @body ReactionDTO - The emoji to remove.
   * @auth Requires a valid bearer access token.
   * @returns Confirmation that the reaction has been removed.
   */
  @Delete('messages/:messageId/reactions')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Remove reaction',
    description: 'Remove a previously added reaction from a message.',
  })
  @ApiParam({ name: 'messageId', type: Number, description: 'Message ID' })
  @ApiBody({ type: ReactionDTO })
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.UNREACTED)
  unreact(
    @Param('messageId', ParseIntPipe) messageId: number,
    @Body() body: ReactionDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.conversationService.unreact(messageId, userId, body.emoji)
  }

  /**
   * Mark a message as read by the current user.
   *
   * @route POST /conversations/messages/:messageId/read
   * @param messageId - The ID of the message.
   * @auth Requires a valid bearer access token.
   * @returns The message read record (messageId, userId, readAt).
   */
  @Post('messages/:messageId/read')
  @Auth([AuthTypes.BEARER])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Mark message as read',
    description: 'Mark a message as read by the authenticated user.',
  })
  @ApiParam({ name: 'messageId', type: Number, description: 'Message ID' })
  @ApiStandardResponses(HttpStatusCode.OK, RESPONSE_MESSAGES.CONVERSATION.MARK_READ)
  async markRead(@Param('messageId', ParseIntPipe) messageId: number, @ActiveUser('userId') userId: number) {
    return this.conversationService.markRead(messageId, userId)
  }
}
