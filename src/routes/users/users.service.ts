import { UserRepository } from './users.repo'
import { HttpException, Injectable } from '@nestjs/common'
import { GetUsersResType } from './users.model'
import { InternalRetrieveUserErrorException } from './users.error'

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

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
}
