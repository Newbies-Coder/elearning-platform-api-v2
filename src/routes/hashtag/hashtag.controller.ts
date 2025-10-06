import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common'
import { HashtagService } from './hashtag.service'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'
import { CreateHashtagDTO, HashtagResDTO, UpdateHashtagDTO } from './dto/hashtag.dto'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { parseSkipTake } from 'src/shared/utils/pagination.util'

@Controller('hashtag')
export class HashtagController {
  constructor(private readonly hashtagService: HashtagService) {}

  @Post()
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(HashtagResDTO)
  create(@Body() body: CreateHashtagDTO, @ActiveUser('userId') userId: number) {
    return this.hashtagService.createHashtag(body, userId)
  }

  @Patch(':id')
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(HashtagResDTO)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateHashtagDTO, @ActiveUser('userId') userId: number) {
    return this.hashtagService.updateHashtag(id, body, userId)
  }

  @Delete(':id')
  @Auth([AuthTypes.BEARER])
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.hashtagService.deleteHashtag(id)
  }

  @Get(':id')
  @Auth([AuthTypes.BEARER])
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hashtagService.findOne(id)
  }

  @Get()
  @Auth([AuthTypes.BEARER])
  list(@Query('skip') skip?: string, @Query('take') take?: string) {
    const { skip: s, take: t } = parseSkipTake(skip, take)
    return this.hashtagService.listHashtags(s, t)
  }
}
