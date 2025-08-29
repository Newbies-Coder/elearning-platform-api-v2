import { Controller, Post, Param, HttpCode, HttpStatus, Delete, Put, Query, Get } from '@nestjs/common'
import { FollowService } from './follow.service'
import {
  FollowersListResDTO,
  FollowingListResDTO,
  FollowResDTO,
  PaginationQueryDTO,
  TeacherIdParamDTO,
  UnfollowResDTO,
} from './dto/follow.dto'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'

@Controller('teachers')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  /**
   * Current user (from Bearer token) follows teacher `:teacherId`.
   * - Idempotent: calling multiple times returns success without duplicating records.
   * - No request body; parameter is in the URL path.
   * @param params.teacherId Target teacher ID (positive integer).
   * @param userId Extracted from access token (`@ActiveUser('userId')`).
   * @returns `FollowResDTO` — `{ success: true, followerId }` where `followerId` is the Follower record ID.
   */
  @Auth([AuthTypes.BEARER])
  @Post('/:teacherId/follow')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(FollowResDTO)
  async follow(@Param() params: TeacherIdParamDTO, @ActiveUser('userId') userId: number) {
    return this.followService.followTeacher(params.teacherId, userId)
  }

  /**
   * Current user unfollows teacher `:teacherId`.
   * - Idempotent: if already unfollowed, still returns `{ success: true }`.
   * - No request body; parameter is in the URL path.
   * @param params.teacherId Target teacher ID.
   * @param userId Extracted from access token.
   * @returns `UnfollowResDTO` — `{ success: true }`.
   */
  @Auth([AuthTypes.BEARER])
  @Put('/:teacherId/unfollow')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(UnfollowResDTO)
  async unfollow(@Param() params: TeacherIdParamDTO, @ActiveUser('userId') userId: number) {
    return this.followService.unfollowTeacher(params.teacherId, userId)
  }

  /**
   * List **followers of a teacher** (users who follow this teacher), with pagination.
   * - Sort: `createdAt DESC` (newest first).
   * - Each item contains basic follower.user info (id, fullname, username, avatar).
   * @param params.teacherId The teacher whose followers to list.
   * @param queryParam `PaginationQueryDTO` with `page` (default 1) and `limit` (default 20, max 100).
   * @returns `FollowersListResDTO` — `{ items, total, page, limit }`.
   */
  @Auth([AuthTypes.BEARER])
  @Get('/:teacherId/followers')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(FollowersListResDTO)
  async followersList(@Param() params: TeacherIdParamDTO, @Query() queryParam: PaginationQueryDTO) {
    return await this.followService.followersList(params.teacherId, queryParam)
  }

  /**
   * List **who this teacher is following** (i.e., the set of teachers followed by this teacher’s user),
   * with pagination. Internally: resolve `teacher.userId` then query `Follower.where.userId = teacher.userId`.
   * - Sort: `createdAt DESC`.
   * - Each item contains the followed `teacher` info (id, specialization, followersCount) and its `user` (id, fullname, avatar).
   * @param params.teacherId The teacher whose following list to show.
   * @param queryParam `PaginationQueryDTO` with `page` and `limit`.
   * @returns `FollowingListResDTO` — `{ items, total, page, limit }`.
   */
  @Auth([AuthTypes.BEARER])
  @Get('/:teacherId/following')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(FollowingListResDTO)
  async followingList(@Param() params: TeacherIdParamDTO, @Query() queryParam: PaginationQueryDTO) {
    return await this.followService.followingList(params.teacherId, queryParam)
  }
}
