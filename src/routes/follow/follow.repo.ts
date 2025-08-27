import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'

@Injectable()
export class FollowRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async findTeacherActive(teacherId: number) {
    return await this.prismaService.teacher.findFirst({
      where: { id: teacherId, isDelete: false, deletedAt: null },
      select: { id: true, userId: true, followersCount: true },
    })
  }

  async follow(userId: number, teacherId: number, actorId: number) {
    return await this.prismaService.$transaction(async (tx) => {
      const existing = await tx.follower.findUnique({
        where: { userId_teacherId: { userId, teacherId } },
      })

      // Đã theo dõi và còn hiệu lực -> idempotent
      if (existing && !existing.isDelete && !existing.deletedAt) {
        return { follow: existing, incremented: false }
      }

      // Đã từng theo dõi nhưng soft-delete -> theo dõi lại
      if (existing) {
        const restored = await tx.follower.update({
          where: { userId_teacherId: { userId, teacherId } },
          data: {
            isDelete: false,
            deletedAt: null,
            updatedById: actorId,
          },
        })
        await tx.teacher.update({
          where: { id: teacherId },
          data: {
            followersCount: {
              increment: 1,
            },
          },
        })
        return { follow: restored, incremented: true }
      }

      // Chưa có -> tạo mới
      const created = await tx.follower.create({
        data: { teacherId, userId, createdById: actorId },
      })
      await tx.teacher.update({
        where: { id: teacherId },
        data: {
          followersCount: {
            increment: 1,
          },
        },
      })
      return { follow: created, incremented: true }
    })
  }
}
