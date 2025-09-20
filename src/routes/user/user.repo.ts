import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { PublicProfileResType } from './user.model'
import { UserNotFoundException } from './user.error'
import { PUBLIC_PROFILE_FIELDS, PublicField } from 'src/shared/constants/user.constant'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Get select fields from config
   * @private
   */
  private getPublicSelectFields(): readonly PublicField[] {
    return PUBLIC_PROFILE_FIELDS
  }

  async findPublicProfile(userId: number): Promise<PublicProfileResType | null> {
    const selectFields = this.getPublicSelectFields()

    const user = await this.prismaService.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        ...Object.fromEntries(selectFields.map((field) => [field, true])),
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

    return user as PublicProfileResType | null
  }
}
