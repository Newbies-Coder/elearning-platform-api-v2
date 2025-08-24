import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import { UserType } from './users.model'
import { ActionTaken, ViolationType } from '@prisma/client'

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

  /**
   * Creates a violation record for a user and (optionally) stores lock duration.
   * Also tracks the staff who created this violation.
   * @param userId - Target user ID.
   * @param reason - Human-readable reason explaining the violation.
   * @param violationType - Violation category (enum).
   * @param actionTaken - Action applied due to the violation (enum).
   * @param lockDurationDays - Optional lock duration in days; persisted for auditing.
   * @param createdById - Admin/staff ID who created the violation.
   * @returns Newly created violation with creator info (id, reason, types, lockDurationDays, createdAt, createdBy).
   */
  async createViolation({
    userId,
    reason,
    violationType,
    actionTaken,
    lockDurationDays,
    createdById,
  }: {
    userId: number
    reason: string
    violationType: ViolationType
    actionTaken: ActionTaken
    lockDurationDays?: number
    createdById: number
  }) {
    return await this.prismaService.userViolation.create({
      data: {
        userId,
        reason,
        violationType,
        actionTaken,
        lockDurationDays: lockDurationDays ?? null,
        createdById,
      },
      select: {
        id: true,
        reason: true,
        violationType: true,
        actionTaken: true,
        lockDurationDays: true,
        createdAt: true,
        createdBy: {
          select: {
            id: true,
            email: true,
            fullname: true,
            role: { select: { id: true, name: true } },
          },
        },
      },
    })
  }

  /**
   * Locks a user until `until` and records who updated it.
   * @param id - User ID to lock.
   * @param days - Future Date when lock expires.
   * @param updatedById - Acting admin ID.
   * @returns Updated user with lock fields.
   */
  async lockUserDays({ id, days, updatedById }: { id: number; days: number; updatedById: number }) {
    const until = new Date(Date.now() + days * 86_400_000)
    return this.lockUser({ id, until, updatedById })
  }

  /**
   * Sets the latest violation reference on the user.
   * Useful for quick lookup of the most recent violation without joining the history.
   * @param userId - The user whose `lastViolationId` will be updated.
   * @param violationId - The violation to mark as the latest one.
   * @param updatedById - Admin/staff ID performing the update.
   * @returns `{ id, email, lastViolationId }` of the updated user.
   */
  async setLastViolation({
    userId,
    violationId,
    updatedById,
  }: {
    userId: number
    violationId: number
    updatedById: number
  }) {
    return this.prismaService.user.update({
      where: { id: userId },
      data: { lastViolationId: violationId, updatedById },
      select: { id: true, email: true, lastViolationId: true },
    })
  }
}
