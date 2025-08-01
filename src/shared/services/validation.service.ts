import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from './prisma.service'
import { ERROR_MESSAGE } from '../constants/error-message.constant'
import { UserStatus } from '../constants/auth.constant'

@Injectable()
export class ValidationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Validates that the given category ID exists.
   * @throws BadRequestException if category not found
   */
  async validateCategoryExists(categoryId: number): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    })

    if (!category) {
      throw new BadRequestException(ERROR_MESSAGE.VALIDATION.COURSE.CATEGORY_ID_INVALID)
    }
  }

  /**
   * Validates that all given hashtag IDs exist.
   * @throws BadRequestException if any hashtag ID is missing
   */
  async validateHashtagIdsExist(hashtagIds: number[]): Promise<void> {
    const found = await this.prisma.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: { id: true },
    })

    const foundIds = new Set(found.map((h) => h.id))
    const missing = hashtagIds.filter((id) => !foundIds.has(id))

    if (missing.length > 0) {
      throw new BadRequestException(`Invalid hashtag IDs: [${missing.join(', ')}]`)
    }
  }

  /**
   * Validates that a role ID exists.
   * @throws BadRequestException if role not found
   */
  async validateRoleExists(roleId: number): Promise<void> {
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
      select: { id: true },
    })

    if (!role) {
      throw new BadRequestException(ERROR_MESSAGE.AUTH.INVALID_ROLE_ID)
    }
  }
  /**
   * Validates that the user exists and has ACTIVE status.
   *
   * @param userId - The ID of the user to validate
   * @throws BadRequestException if user not found or not active
   */
  async validateUserStatus(userId: number): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        status: true,
      },
    })

    if (!user) {
      throw new BadRequestException(ERROR_MESSAGE.AUTH.USER_NOT_FOUND)
    }

    // Check user status
    if (user.status === UserStatus.INACTIVE) {
      throw new UnauthorizedException(ERROR_MESSAGE.USER.ACCOUNT_INACTIVE)
    }

    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException(ERROR_MESSAGE.USER.ACCOUNT_BLOCKED)
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException(ERROR_MESSAGE.USER.ACCOUNT_SUSPENDED)
    }
  }
}
