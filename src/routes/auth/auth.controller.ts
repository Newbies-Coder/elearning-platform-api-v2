import { Controller, Post, Body, Req, Ip, HttpCode, HttpStatus, Get, Query, Res } from '@nestjs/common'
import { AuthService } from './auth.service'
import {
  LoginBodyDTO,
  LoginResDTO,
  LogoutBodyDTO,
  MessageResDTO,
  RefreshTokenBodyDTO,
  RefreshTokenResDTO,
  RegisterBodyDTO,
  RegisterResDTO,
  SendOTPBodyDTO,
} from './dto/auth.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { UserAgent } from 'src/shared/decorator/user-agent.decorator'
import { IsPublic } from 'src/shared/decorator/auth.decorator'
import { GoogleService } from './google.service'
import { Response } from 'express'
import { envConfig } from 'src/shared/config'
import { FacebookService } from './facebook.service'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleService: GoogleService,
    private readonly facebookService: FacebookService,
  ) {}

  @Post('register')
  @IsPublic()
  @ZodSerializerDto(RegisterResDTO)
  async register(@Body() body: RegisterBodyDTO) {
    return await this.authService.register(body)
  }

  @Post('otp')
  @IsPublic()
  @ZodSerializerDto(MessageResDTO)
  async sendOTP(@Body() body: SendOTPBodyDTO) {
    return await this.authService.sendOTP(body)
  }

  @Post('login')
  @ZodSerializerDto(LoginResDTO)
  async login(@Body() body: LoginBodyDTO, @UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.authService.login({
      ...body,
      userAgent,
      ip,
    })
  }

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

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ZodSerializerDto(MessageResDTO)
  async logout(@Body() body: LogoutBodyDTO) {
    return await this.authService.logout(body)
  }
  @Get('google')
  @IsPublic()
  async getGoogleAuthUrl(@UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.googleService.getAuthorizationUrl({ userAgent, ip })
  }
  @Get('google/callback')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  async googleCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    const redirectUrl = new URL(envConfig.googleClientRedirectUri)

    try {
      const { accessToken, refreshToken } = await this.googleService.googleCallback({ code, state })
      redirectUrl.searchParams.set('accessToken', accessToken)
      redirectUrl.searchParams.set('refreshToken', refreshToken)
    } catch (error) {
      redirectUrl.searchParams.set('errorMessage', ERROR_MESSAGE.AUTH.GOOGLE_LOGIN_FAILED)
    }

    return res.redirect(redirectUrl.toString())
  }

  //facebook authentication
  // === FACEBOOK ===
  @Get('facebook')
  @IsPublic()
  async getFacebookAuthUrl(@UserAgent() userAgent: string, @Ip() ip: string) {
    return this.facebookService.getAuthorizationUrl({ userAgent, ip })
  }

  @Get('facebook/callback')
  @IsPublic()
  @HttpCode(HttpStatus.OK)
  async facebookCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    const redirectUrl = new URL(envConfig.facebookClientRedirectUri)

    try {
      const { accessToken, refreshToken } = await this.facebookService.facebookCallback({ code, state })
      redirectUrl.searchParams.set('accessToken', accessToken)
      redirectUrl.searchParams.set('refreshToken', refreshToken)
    } catch (error) {
      redirectUrl.searchParams.set('errorMessage', ERROR_MESSAGE.AUTH.FACEBOOK_LOGIN_FAILED)
    }

    return res.redirect(redirectUrl.toString())
  }
}
