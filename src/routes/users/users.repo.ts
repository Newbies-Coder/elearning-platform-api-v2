import { UserStatus } from './../../shared/constants/auth.constant'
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

  /**
   * Finds an active (not soft-deleted) user by ID.
   * @param id - The user ID to look up.
   * @returns `{ id, email, lockExpirationDate }` if found; otherwise `null`.
   */
  async findActiveById(id: number) {
    return await this.prismaService.user.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, email: true, lockExpirationDate: true },
    })
  }

  /**
   * Locks a user until `until` and records who updated it.
   * @param id - User ID to lock.
   * @param until - Future Date when lock expires.
   * @param updatedById - Acting admin ID.
   * @returns Updated user with lock fields.
   */
  async lockUser({ id, until, updatedById }: { id: number; until: Date; updatedById: number }) {
    return await this.prismaService.user.update({
      where: { id },
      data: { lockExpirationDate: until, updatedById },
      select: { id: true, email: true, lockExpirationDate: true },
    })
  }

  /**
   * Unlocks a user by clearing `lockExpirationDate`.
   * @param id - User ID to unlock.
   * @param updatedById - Acting admin ID.
   * @returns Updated user with lock fields.
   */
  async unlockUser({ id, updatedById }: { id: number; updatedById: number }) {
    return await this.prismaService.user.update({
      where: { id },
      data: { lockExpirationDate: null, updatedById },
      select: { id: true, email: true, lockExpirationDate: true },
    })
  }
}
