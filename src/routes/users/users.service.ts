import { UserRepository } from './users.repo'
import { HttpException, Injectable } from '@nestjs/common'
import { GetUsersResType, LockUserBodyType, UserLockResType } from './users.model'
import {
  InternalLockUserErrorException,
  InternalRetrieveUserErrorException,
  InternalUnlockUserErrorException,
  InvalidUntilDatetimeException,
  LockPayloadRequiredException,
  LockUntilMustBeFutureException,
  UserNotFoundException,
} from './users.error'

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
}
