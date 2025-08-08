import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common'
import { HashingService } from 'src/shared/services/hashing.service'
import { TokenService } from 'src/shared/services/token.service'
import { generateOTP, isNotFoundPrismaError, isUniqueConstraintPrismaError } from 'src/shared/helper'
import { RolesService } from './role.service'
import {
  LoginBodyType,
  ProfileResType,
  RefreshTokenBodyType,
  RegisterBodyType,
  SendOTPBodyType,
  UpdateAvatarResType,
  UpdateUserProfileType,
} from './auth.model'
import { AuthRepository } from './auth.repo'
import { SharedUserRepository } from 'src/shared/repositories/shared-user.repo'
import { addMilliseconds } from 'date-fns'
import ms from 'ms'
import { envConfig } from 'src/shared/config'
import { TypeVerifycationCode } from 'src/shared/constants/auth.constant'
import { EmailService } from 'src/shared/services/email.service'
import { AccessTokenDto } from 'src/shared/dto/jwt.dto'
import { PrismaService } from 'src/shared/services/prisma.service'
import { DEFAULT_OAUTH_VALUES } from 'src/shared/constants/oauth.constant'
import { v4 as uuidv4 } from 'uuid'
import { validateUserStatus } from 'src/shared/utils/auth.util'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { UserNotFoundException } from 'src/shared/constants/file-error.constant'
import { MESSAGES } from 'src/shared/constants/succes-message.constant'


@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly tokenService: TokenService,
    private readonly rolesService: RolesService,
    private readonly authRepository: AuthRepository,
    private readonly shareUserRepository: SharedUserRepository,
    private readonly emailService: EmailService,
    private readonly prismaService: PrismaService,
  ) {}
  /**
   * Creates a new user from OAuth provider data if they don’t already exist.
   *
   * @param email - The user’s email retrieved from the OAuth provider.
   * @param name - (Optional) The user’s full name provided by the OAuth provider.
   * @param avatar - (Optional) The user’s avatar URL from the OAuth provider.
   * @returns A promise that resolves to the existing or newly created user including their role.
   *
   * @throws {BadRequestException} If the default client role ID is invalid or missing.
   * @throws {InternalServerErrorException} If the database operation fails during user creation.
   */

  async createOAuthUserIfNotExist(email: string, name?: string, avatar?: string) {
    try {
      const existing = await this.authRepository.findUniqueUserIncludeRole({ email })
      if (existing) return existing
      return this.prismaService.$transaction(async (prisma) => {
        const clientRoleId = await this.rolesService.getClientRoleId()
        const roleExists = await prisma.role.findUnique({ where: { id: clientRoleId } })
        if (!roleExists) {
          throw new BadRequestException('Client role does not exist')
        }

        const hashedPassword = await this.hashingService.hashPassword(uuidv4())
        const defaults = envConfig.oauthDefaults

        return prisma.user.create({
          data: {
            email,
            password: hashedPassword,
            fullname: name ?? defaults.FULL_NAME,
            phoneNumber: defaults.PHONE_NUMBER,
            roleId: clientRoleId,
            avatar: avatar ?? defaults.AVATAR,
          },
          select: {
            id: true,
            email: true,
            fullname: true,
            // optional if get role from database
            role: { select: { id: true, name: true } },
          },
        })
      })
    } catch (error) {
      console.error(`Failed to create OAuth user: ${error.message}`)
      throw new InternalServerErrorException('Failed to create OAuth user')
    }
  }
  /**
   * Registers a device for the user based on userId, userAgent, and IP.
   * If the device already exists, it updates `lastActive` and marks it as active.
   * If it doesn't exist, it creates a new device record.
   *
   * @param userId - ID of the user
   * @param userAgent - User-Agent string of the device
   * @param ip - IP address of the device
   * @returns The registered or updated device
   * @throws InternalServerErrorException - If database operation fails
   */
  async registerDevice(userId: number, userAgent: string, ip: string) {
    // Check if device already exists based on userId, userAgent, and IP
    const existingDevice = await this.authRepository.findDeviceByUserAgentAndIp(userId, userAgent, ip)

    if (existingDevice) {
      // Update lastActive timestamp and mark device as active
      await this.authRepository.udpateDevice(existingDevice.id, {
        lastActive: new Date(),
        isActive: true,
      })

      return existingDevice
    }

    // Create a new device if no match found
    return this.authRepository.createDevice({
      userId,
      userAgent,
      ip,
      lastActive: new Date(),
      isActive: true,
    })
  }
  /**
   * Deletes all refresh tokens for a specific user and device.
   * This is used to ensure that only one valid refresh token exists per device.
   *
   * @param userId - ID of the user
   * @param deviceId - ID of the device
   * @returns Promise resolving to the count of deleted refresh tokens
   */
  async deleteRefreshTokensForDevice(userId: number, deviceId: number) {
    return await this.authRepository.deleteOldRefreshTokens(userId, deviceId)
  }

  async register(createAuthDto: RegisterBodyType) {
    try {
      // Verify the OTP code
      const verifycationCode = await this.authRepository.findVerificationCodeByEmailAndType({
        email: createAuthDto.email,
        // This is the code sent via email
        code: createAuthDto.code,
        type: TypeVerifycationCode.REGISTER,
      })

      if (!verifycationCode) {
        throw new UnprocessableEntityException([
          {
            message: `Verification code for email ${createAuthDto.email} not found or invalid.`,
            path: 'code',
          },
        ])
      }

      if (verifycationCode.expiresAt < new Date()) {
        throw new UnprocessableEntityException([
          {
            message: `Verification code for email ${createAuthDto.email} has expired.`,
            path: 'code',
          },
        ])
      }

      const clientRoleId = await this.rolesService.getClientRoleId()
      const { email, password, fullname, phoneNumber } = createAuthDto
      const hashedPassword = await this.hashingService.hashPassword(password)
      // This part was missing previously
      return await this.authRepository.createUser({
        email,
        password: hashedPassword,
        fullname,
        phoneNumber,
        roleId: clientRoleId,
      })
    } catch (error) {
      if (isUniqueConstraintPrismaError(error)) {
        throw new UnprocessableEntityException({
          message: `User with email ${createAuthDto.email} already exists.`,
          path: 'email',
        })
      }
      throw error
    }
  }

  async sendOTP(body: SendOTPBodyType) {
    try {
      const user = await this.shareUserRepository.findUnique({ email: body.email })
      if (user) {
        throw new UnprocessableEntityException({
          message: `User with email ${body.email} already exists.`,
          path: 'email',
        })
      }

      const code = generateOTP()
      const expiresAt = addMilliseconds(new Date(), ms(envConfig.otpExpiresIn)) // 5 minutes expiration time

      const verificationCode = await this.authRepository.createVerificationCode({
        email: body.email,
        code,
        type: body.type,
        expiresAt,
      })

      const { error } = await this.emailService.sendOtpEmail({
        email: body.email,
        code,
      })

      if (error) {
        throw new UnprocessableEntityException({
          message: `Failed to send OTP to ${body.email}. Please try again later.`,
          path: 'code',
        })
      }

      return { message: 'OTP sent successfully' }
    } catch (error) {
      if (isUniqueConstraintPrismaError(error)) {
        throw new ConflictException(`User with email ${body.email} not exists in systems.`)
      }
      throw error
    }
  }

  async generateAccessAndRefreshToken({ userId, deviceId, roleId, roleName, email }: AccessTokenDto) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken({
        userId,
        email,
        deviceId,
        roleId,
        roleName,
      }),
      this.tokenService.signRefreshToken({
        userId,
        email,
      }),
    ])

    const decodeRefreshToken = await this.tokenService.verifyRefreshToken(refreshToken)

    await this.authRepository.createRefreshToken({
      userId,
      token: refreshToken,
      expiresAt: new Date(decodeRefreshToken.exp * 1000),
      deviceId,
    })

    return {
      accessToken,
      refreshToken,
    }
  }

  async login(body: LoginBodyType & { userAgent: string; ip: string }) {
    try {
      const user = await this.authRepository.findUniqueUserIncludeRole({ email: body.email })

      if (!user) {
        throw new UnprocessableEntityException([
          {
            message: 'Email is not exist',
            path: 'email',
          },
        ])
      }

      const isPasswordValid = await this.hashingService.comparePassword(body.password, user.password)
      if (!isPasswordValid) {
        throw new UnprocessableEntityException([
          {
            message: 'Password is incorrect',
            field: 'password',
          },
        ])
      }

      const device = await this.authRepository.createDevice({
        userId: user.id,
        userAgent: body.userAgent,
        ip: body.ip,
      })

      const tokens = await this.generateAccessAndRefreshToken({
        userId: user.id,
        email: user.email,
        deviceId: device.id,
        roleId: user.roleId,
        roleName: user.role.name,
      })

      return tokens
    } catch (error) {
      if (isUniqueConstraintPrismaError(error)) {
        throw new ConflictException(`User with email ${body.email} already exists.`)
      }
      throw error
    }
  }

  async refreshToken({ refreshToken, userAgent, ip }: RefreshTokenBodyType & { userAgent: string; ip: string }) {
    try {
      // 1. Verify if the refresh token is valid
      const { userId, email } = await this.tokenService.verifyRefreshToken(refreshToken)

      // 2. Check if the token exists in the database
      const refreshTokenInDb = await this.authRepository.findUniqueRefreshTokenIncludeUserRole(refreshToken)
      if (!refreshTokenInDb) {
        throw new UnauthorizedException('Refresh token has been revoked or does not exist')
      }

      // 3. Update device information
      const {
        deviceId,
        user: {
          roleId,
          role: { name: roleName },
        },
      } = refreshTokenInDb
      const $updateDevice = this.authRepository.udpateDevice(deviceId, {
        userAgent,
        ip,
        lastActive: new Date(),
      })

      // 4. Delete the old refresh token
      const $deleteRefreshToken = this.authRepository.deleteRefreshToken(refreshToken)

      // 5. Generate new access and refresh tokens
      const newTokens = this.generateAccessAndRefreshToken({
        userId: +userId,
        email,
        deviceId,
        roleId,
        roleName,
      })

      const [, , tokens] = await Promise.all([$updateDevice, $deleteRefreshToken, newTokens])
      return tokens
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error
      }
      throw new UnauthorizedException()
    }
  }

  async logout({ refreshToken }: RefreshTokenBodyType): Promise<{ message: string }> {
    try {
      // 1. Verify if the refresh token is valid
      await this.tokenService.verifyRefreshToken(refreshToken)

      // 2. Delete the old refresh token
      const $deleteRefreshToken = await this.authRepository.deleteRefreshToken(refreshToken)

      // 3. Update device status
      await this.authRepository.udpateDevice($deleteRefreshToken.deviceId, {
        isActive: false,
      })
      return { message: 'Logout successfuly' }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error
      }
      if (isNotFoundPrismaError(error)) {
        throw new UnauthorizedException('Refresh token has been revoked or does not exist')
      }
      throw new UnauthorizedException()
    }
  }
  /**
   * Retrieves the authenticated user's profile.
   *
   * @param userId - The ID of the authenticated user.
   * @returns The user's profile information.
   *
   * @throws {BadRequestException} If the user is not found.
   * @throws {UnauthorizedException} If the user's account status is inactive, blocked, or suspended.
   */
  async getUserProfile(userId: number) {
    const user = await this.authRepository.findUserIncludeRoleById(userId)

    if (!user) {
      throw new BadRequestException(ERROR_MESSAGE.AUTH.USER_NOT_FOUND)
    }
    await this.authRepository.validateUserStatus(userId)

    return user
  }
  /**
   * Updates the authenticated user's profile.
   *
   * @param userId - The ID of the authenticated user.
   * @param body - The new profile data to update.
   * @returns The updated user's profile information.
   *
   * @throws {BadRequestException} If the user is not found.
   * @throws {UnauthorizedException} If the user's account status is inactive, blocked, or suspended.
   */
  async updateUserProfile(userId: number, body: UpdateUserProfileType) {
    const existingUser = await this.authRepository.findUserIncludeRoleById(userId)

    if (!existingUser) {
      throw new BadRequestException(ERROR_MESSAGE.AUTH.USER_NOT_FOUND)
    }
    // Validate user status before updating
    await this.authRepository.validateUserStatus(userId)

    return this.authRepository.updateUserProfile(userId, body)
  }
  /**
   * Updates the avatar URL of the user.
   *
   * @param userId - The ID of the user.
   * @param avatarUrl - The new avatar URL.
   * @returns The updated avatar URL.
   */
  async updateUserAvatar(userId: number, avatarUrl: string): Promise<UpdateAvatarResType> {
    const user = await this.authRepository.findUserById(userId)
    if (!user) {
      throw UserNotFoundException
    }

    await this.authRepository.validateUserStatus(userId)

    const updated = await this.authRepository.updateAvatarUser(userId, { avatar: avatarUrl })
    return {
      message: MESSAGES.USER.AVATAR_UPDATED,
      avatar: updated.avatar,
    }
  }
}
