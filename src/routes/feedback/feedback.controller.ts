import { Controller, Post, Body, Get, Query, Param, Delete, ParseIntPipe } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { parseSkipTake } from 'src/shared/utils/pagination.util'
import { FeedbackService } from './feedback.service'
import { CreateFeedbackDTO, FeedbackResDTO, GetAdminFeedbackQueryDTO, GetFeedbacksResDTO } from './dto/feedback.dto'

@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(FeedbackResDTO)
  async create(@Body() body: CreateFeedbackDTO, @ActiveUser('userId') userId: number) {
    return this.feedbackService.createFeedback(body, userId)
  }

  @Get(':id')
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(FeedbackResDTO)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.feedbackService.getFeedbackDetail(id)
  }

  @Delete(':id')
  @Auth([AuthTypes.BEARER])
  async delete(@Param('id', ParseIntPipe) id: number, @ActiveUser('userId') userId: number) {
    return this.feedbackService.deleteFeedback(id, userId)
  }

  @Get()
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(GetFeedbacksResDTO)
  async adminList(@Query() query: GetAdminFeedbackQueryDTO) {
    const { skip, take } = parseSkipTake(query.skip?.toString(), query.take?.toString())
    return this.feedbackService.getAdminFeedbacks(query, skip, take)
  }
}
