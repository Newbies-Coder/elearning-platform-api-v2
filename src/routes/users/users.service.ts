import { UserRepository } from './users.repo'
import { HttpException, Injectable } from '@nestjs/common'
import {
  CreateUserViolationBodyType,
  CreateUserViolationResType,
  GetUsersResType,
  LockUserBodyType,
  UserLockResType,
} from './users.model'
import {
  InternalCreateViolationErrorException,
  InternalLockUserErrorException,
  InternalRetrieveUserErrorException,
  InternalUnlockUserErrorException,
  InvalidUntilDatetimeException,
  LockDurationRequiredForViolationException,
  LockPayloadRequiredException,
  LockUntilMustBeFutureException,
  UserNotFoundException,
} from './users.error'
import { ActionTaken } from 'src/shared/constants/user.constant'

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}
  /**
   * Retrieves all users from the data source.
   * This method calls the user repository to fetch all user records,
   * and returns a response object containing the user list and the total number of users.
   * If an error occurs during the retrieval process:
   * - If the error is an instance of `HttpException`, it will be re-thrown as is.
   * - Otherwise, it throws a generic `InternalRetrieveUserErrorException` to indicate an internal failure.
   * @returns {Promise<GetUsersResType>} An object containing the list of users and the total item count.
   * @throws {HttpException | InternalRetrieveUserErrorException} If an error occurs during data retrieval.
   */
  async getAllUsers(): Promise<GetUsersResType> {
    try {
      const users = await this.userRepository.getAll()
      return {
        data: users,
        totalItems: users.length,
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error
      }
      throw InternalRetrieveUserErrorException
    }
  }

  /**
   * Locks a user account either for a given duration (in minutes) or until a specific datetime.
   * Requires a valid Bearer token; the acting admin’s `userId` is recorded as `updatedById`.
   * @param params.id The target user ID to lock.
   * @param params.body The lock payload containing `durationMinutes` (number of minutes) or `until` (Date preprocessed by DTO).
   * @param params.updatedById The authenticated admin/actor ID performing this action (captured from access token).
   * @returns {Promise<UserLockResType>} The updated user lock state (including `lockExpirationDate`).
   * @throws {UserNotFoundException} When the user does not exist or is soft-deleted.
   * @throws {LockPayloadRequiredException} When neither `durationMinutes` nor `until` is provided.
   * @throws {LockUntilMustBeFutureException} When the computed `until` is not in the future.
   * @throws {InvalidUntilDatetimeException} When `until` cannot be parsed into a valid Date (if preprocessing/DTO triggers this).
   * @throws {InternalLockUserErrorException} For any unexpected server-side failure (non-HttpException).
   */
  async lockUser({
    id,
    body,
    updatedById,
  }: {
    id: number
    body: LockUserBodyType
    updatedById: number
  }): Promise<UserLockResType> {
    try {
      const user = await this.userRepository.findActiveById(id)
      if (!user) throw UserNotFoundException

      // must have durationMinutes or until
      if (!body.durationMinutes && !body.until) throw LockPayloadRequiredException

      let until: Date
      if (typeof body.durationMinutes === 'number') {
        until = new Date(Date.now() + body.durationMinutes * 60_000)
      } else {
        until = body.until!
      }

      if (!until || until.getTime() <= Date.now()) {
        throw LockUntilMustBeFutureException
      }

      const updated = await this.userRepository.lockUser({ id, until, updatedById })
      return updated
    } catch (error) {
      if (error instanceof HttpException) throw error
      throw InternalLockUserErrorException
    }
  }

  /**
   * Unlocks a user account by clearing `lockExpirationDate`.
   * Requires a valid Bearer token; the acting admin’s `userId` is recorded as `updatedById`.
   * @param params.id The target user ID to unlock.
   * @param params.updatedById The authenticated admin/actor ID performing this action (captured from access token).
   * @returns {Promise<UserLockResType>} The updated user lock state with `locked = false` and `lockExpirationDate = null`.
   * @throws {UserNotFoundException} When the user does not exist or is soft-deleted.
   * @throws {InternalUnlockUserErrorException}For any unexpected server-side failure (non-HttpException).
   */
  async unlockUser({ id, updatedById }: { id: number; updatedById: number }): Promise<UserLockResType> {
    try {
      const user = await this.userRepository.findActiveById(id)
      if (!user) throw UserNotFoundException

      const updated = await this.userRepository.unlockUser({ id, updatedById })
      return updated
    } catch (error) {
      if (error instanceof HttpException) throw error
      throw InternalUnlockUserErrorException
    }
  }

  /**
   * Creates a violation record for a user, optionally applies a lock,
   * and updates the user's `lastViolationId` for quick lookup.
   * @param params.id - Target user ID.
   * @param params.body - Violation payload (reason, violationType, actionTaken, lockDurationDays?).
   * @param params.adminId - Acting admin/staff ID who marks the violation.
   * @returns {Promise<CreateUserViolationResType>} The created violation augmented with `lockExpirationDate`
   *   (null if not locked or unchanged if already locked and no new lock applied).
   * @throws {UserNotFoundException}
   *   Thrown when the user does not exist or has been soft-deleted.
   * @throws {LockDurationRequiredForViolationException}
   *   Thrown when `actionTaken` is `LOCK` but `lockDurationDays` is missing.
   * @throws {HttpException}
   *   Re-thrown as-is for any handled domain exceptions in the flow.
   * @throws {InternalCreateViolationErrorException}
   *   Thrown for any unexpected server-side failure.
   */
  async markViolationForUser({
    id,
    body,
    adminId,
  }: {
    id: number
    body: CreateUserViolationBodyType
    adminId: number
  }): Promise<CreateUserViolationResType> {
    try {
      const user = await this.userRepository.findActiveById(id)
      if (!user) throw UserNotFoundException

      if (body.actionTaken === ActionTaken.LOCK && !body.lockDurationDays) {
        throw LockDurationRequiredForViolationException
      }

      const violation = await this.userRepository.createViolation({
        userId: id,
        reason: body.reason,
        violationType: body.violationType,
        actionTaken: body.actionTaken,
        lockDurationDays: body.lockDurationDays,
        createdById: adminId,
      })

      let lockExpirationDate: Date | null = user.lockExpirationDate ?? null
      if (body.actionTaken === ActionTaken.LOCK && body.lockDurationDays) {
        const lockedUser = await this.userRepository.lockUserDays({
          id,
          days: body.lockDurationDays,
          updatedById: adminId,
        })
        lockExpirationDate = lockedUser.lockExpirationDate
      }

      await this.userRepository.setLastViolation({
        userId: id,
        violationId: violation.id,
        updatedById: adminId,
      })

      return {
        ...violation,
        lockExpirationDate,
      }
    } catch (error) {
      if (error instanceof HttpException) throw error
      throw InternalCreateViolationErrorException
    }
  }
}
