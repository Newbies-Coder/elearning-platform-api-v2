import { HttpException, Injectable } from '@nestjs/common'
import {
  CannotFollowSelfException,
  InternalFollowTeacherErrorException,
  TeacherNotFoundException,
} from './follow.error'
import { FollowRepository } from './follow.repo'

@Injectable()
export class FollowService {
  constructor(private readonly followRepository: FollowRepository) {}

  async followTeacher(teacherId: number, userId: number) {
    try {
      const teacher = await this.followRepository.findTeacherActive(teacherId)
      if (!teacher) throw TeacherNotFoundException
      if (teacher.userId === userId) throw CannotFollowSelfException

      const { follow: follower } = await this.followRepository.follow(userId, teacherId, userId)
      return { success: true as const, followerId: follower.id }
    } catch (error) {
      if (error instanceof HttpException) throw error
      throw InternalFollowTeacherErrorException
    }
  }
}
