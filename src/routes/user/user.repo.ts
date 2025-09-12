import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/shared/services/prisma.service"
import { PublicProfileResType } from "./user.model"
import { UserNotFoundException } from "./user.error"

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async findPublicProfile(userId: number): Promise<PublicProfileResType | null> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        username: true,
        fullname: true,
        avatar: true,
        dateOfBirth: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        _count: {
          select: {
            userFollower: true,
            userEnrollment: true,
            userCertificate: true,
          },
        },
      },
    })

    if (!user) throw UserNotFoundException

    return {
      id: user.id,
      username: user.username,
      fullname: user.fullname,
      avatar: user.avatar,
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt,
      role: user.role,
      stats: {
        totalFollowers: user._count.userFollower,
        totalCourses: user._count.userEnrollment,
        totalCertificates: user._count.userCertificate,
      },
    }
  }
}