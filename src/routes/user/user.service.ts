import { Injectable } from "@nestjs/common"
import { UserRepository } from "./user.repo"
import { PublicProfileResType } from "./user.model"
import { UserNotFoundException } from "./user.error"

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getPublicProfile(userId: number): Promise<PublicProfileResType> {
    const profile = await this.userRepository.findPublicProfile(userId)
    if (!profile) throw UserNotFoundException
    return profile
  }
}