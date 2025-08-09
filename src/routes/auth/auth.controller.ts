import {
  Controller,
  Post,
  Body,
  Req,
  Ip,
  HttpCode,
  HttpStatus,
  Get,
  Query,
  Res,
  Inject,
  Patch,
  BadRequestException,
} from '@nestjs/common'
import { AuthService } from './auth.service'
import {
  ForgotPasswordResDTO,
  LoginBodyDTO,
  LoginResDTO,
  LogoutBodyDTO,
  MessageResDTO,
  ProfileResDTO,
  RefreshTokenBodyDTO,
  RefreshTokenResDTO,
  RegisterBodyDTO,
  RegisterResDTO,
  ResetPasswordResDTO,
  SendOTPBodyDTO,
  UpdateUserProfileDTO,
} from './dto/auth.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { UserAgent } from 'src/shared/decorator/user-agent.decorator'
import { Auth, IsPublic } from 'src/shared/decorator/auth.decorator'
import { GoogleService } from './google.service'
import { Response } from 'express'
import { FacebookService } from './facebook.service'
import { AuthError } from 'src/shared/constants/auth-error.enum'
import { handleOAuthCallback } from 'src/shared/helper/oauth.helper'
import { envConfig } from 'src/shared/config'
import { currentUser } from 'src/shared/decorator/currentUser.decorator'
import { User } from '@prisma/client'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { ProfileResType, UpdateAvatarResType } from './auth.model'
import { CloudinaryService } from 'src/shared/services/cloudinary.service'
import { UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { multerOptions } from 'src/shared/utils/multer.util'
import { NoFileProvidedException } from 'src/shared/constants/file-error.constant'

@Controller('auth')
export class AuthController {
  private readonly googleRedirectBase: URL
  private readonly facebookRedirectBase: URL
  constructor(
    private readonly authService: AuthService,
    @Inject(GoogleService) private readonly googleService: GoogleService,
    @Inject(FacebookService) private readonly facebookService: FacebookService,
    private readonly cloudinaryService: CloudinaryService,
  ) {
    this.googleRedirectBase = new URL(envConfig.googleClientRedirectUri)
    this.facebookRedirectBase = new URL(envConfig.facebookClientRedirectUri)
  }

  /**
   * Registers a new user with email/phone and password.
   * @param body - The user registration data.
   * @returns Registered user info and tokens.
   */
  @Post('register')
  @IsPublic()
  @ZodSerializerDto(RegisterResDTO)
  async register(@Body() body: RegisterBodyDTO) {
    return await this.authService.register(body)
  }

  /**
   * Sends OTP to the provided email or phone.
   * @param body - Contains destination to send OTP.
   * @returns A message confirming OTP sent.
   */
  @Post('otp')
  @IsPublic()
  @ZodSerializerDto(MessageResDTO)
  async sendOTP(@Body() body: SendOTPBodyDTO) {
    return await this.authService.sendOTP(body)
  }

  /**
   * Authenticates a user using email/phone and password.
   * @param body - Login credentials.
   * @param userAgent - The client's user agent string.
   * @param ip - The client's IP address.
   * @returns Access and refresh tokens.
   */
  @Post('login')
  @ZodSerializerDto(LoginResDTO)
  async login(@Body() body: LoginBodyDTO, @UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.authService.login({
      ...body,
      userAgent,
      ip,
    })
  }

   /**
   * Refreshes the access token using a valid refresh token.
   * @param body - The refresh token data.
   * @param userAgent - The client's user agent string.
   * @param ip - The client's IP address.
   * @returns New access and refresh tokens.
   */
  @Post('refresh-token')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(RefreshTokenResDTO)
  async refreshToken(@Body() body: RefreshTokenBodyDTO, @UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.authService.refreshToken({
      ...body,
      userAgent,
      ip,
    })
  }


  /**
   * Logs out a user by revoking their refresh token.
   * @param body - Contains the refresh token to revoke.
   * @returns A success message.
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  async logout(@Body() body: LogoutBodyDTO) {
    return await this.authService.logout(body)
  }


   /**
   * Sends a reset password link or OTP to the user.
   * @param body - Contains email/phone of the user.
   * @returns A message indicating the request result.
   */
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @IsPublic()
  @ZodSerializerDto(MessageResDTO)
  async forgotPassword(@Body() body: ForgotPasswordResDTO) {
    return await this.authService.forgotPassword(body)
  }

   /**
   * Resets the user password using provided token or OTP.
   * @param body - Contains new password and verification data.
   * @returns A message confirming password reset.
   */
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @IsPublic()
  @ZodSerializerDto(MessageResDTO)
  async resetPassword(@Body() body: ResetPasswordResDTO) {
    return await this.authService.resetPassword(body)
  }

  /**
   * Retrieves the currently authenticated user.
   * Only accessible by Admin users.
   * @param currentUser - The authenticated user object.
   * @returns The current user's details.
   */
  @Get('current-user')
  @HttpCode(HttpStatus.OK)
  async findOne(@currentUser() currentUser: User) {
    console.log(currentUser)
    return currentUser
  }

  /**
   * Generates the Google OAuth authorization URL.
   *
   * @param userAgent - The client's user agent string.
   * @param ip - The client's IP address.
   * @returns The authorization URL.
   */
  @Get('google')
  @IsPublic()
  async getGoogleAuthUrl(@UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.googleService.getAuthorizationUrl({ userAgent, ip })
  }
  /**
   * Handles the Google OAuth callback, exchanging the authorization code for tokens.
   *
   * @param code - The authorization code from Google.
   * @param state - The state parameter for CSRF protection.
   * @param res - The HTTP response object for redirecting.
   * @returns Redirects to the client with access and refresh tokens or an error message.
   */
  @Get('google/callback')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  /**
   * Handles the Google OAuth callback, exchanging code for tokens.
   * Redirects with token or error message.
   */
  async googleCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    const redirectUrl = await handleOAuthCallback(
      this.googleService,
      this.googleRedirectBase,
      code,
      state,
      AuthError.GOOGLE_LOGIN_FAILED,
    )

    return res.redirect(redirectUrl.toString())
  }

  /**
   * Generates the Facebook OAuth authorization URL.
   *
   * @param userAgent - The client's user agent string.
   * @param ip - The client's IP address.
   * @returns The authorization URL.
   */

  @Get('facebook')
  @IsPublic()
  async getFacebookAuthUrl(@UserAgent() userAgent: string, @Ip() ip: string) {
    return this.facebookService.getAuthorizationUrl({ userAgent, ip })
  }

  /**
   * Handles the Facebook OAuth callback, exchanging the authorization code for tokens.
   *
   * @param code - The authorization code from Facebook.
   * @param state - The state parameter for CSRF protection.
   * @param res - The HTTP response object for redirecting.
   * @returns Redirects to the client with access and refresh tokens or an error message.
   */
  @Get('facebook/callback')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  async facebookCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    const redirectUrl = await handleOAuthCallback(
      this.facebookService,
      this.facebookRedirectBase,
      code,
      state,
      AuthError.FACEBOOK_LOGIN_FAILED,
    )

    return res.redirect(redirectUrl.toString())
  }
  /**
   * Retrieves the authenticated user's profile.
   *
   * @param userId - The ID of the authenticated user.
   * @returns The user's profile information.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Get('profile')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(ProfileResDTO)
  async getProfile(@ActiveUser('userId') userId: number): Promise<ProfileResType> {
    return await this.authService.getUserProfile(userId)
  }
  /**
   * Updates the authenticated user's profile.
   *
   * @param userId - The ID of the authenticated user.
   * @param body - The updated profile information.
   * @returns The updated user's profile information.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Patch('profile')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(ProfileResDTO)
  async updateProfile(
    @ActiveUser('userId') userId: number,
    @Body() body: UpdateUserProfileDTO,
  ): Promise<ProfileResType> {
    return await this.authService.updateUserProfile(userId, body)
  }

  /**
   * Uploads a new avatar image and updates the user's profile.
   *
   * @param userId - The ID of the authenticated user.
   * @param file - The uploaded avatar image.
   * @returns Success message + new avatar URL.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Post('avatar')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  @HttpCode(HttpStatus.OK)
  async uploadAvatar(
    @ActiveUser('userId') userId: number,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UpdateAvatarResType> {
    if (!file) {
      throw NoFileProvidedException
    }

    const avatarUrl = await this.cloudinaryService.uploadImage(file)
    return this.authService.updateUserAvatar(userId, avatarUrl)
  }
}
