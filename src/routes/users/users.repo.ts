import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { UserType } from './users.model'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}
  /**
   * Gets all users
   *
   * @returns Promise resolving to an array of users
   */

  async getAll(): Promise<UserType[]> {
    return await this.prismaService.user.findMany({
      where: {
        deletedAt: null,
      },
    })
  }
}
