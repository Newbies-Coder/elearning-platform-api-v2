import { Injectable } from '@nestjs/common'
import { google } from 'googleapis'
import { envConfig } from 'src/shared/config'
import { AuthStateType } from './auth.model'
import { AuthRepository } from './auth.repo'
import { HashingService } from 'src/shared/services/hashing.service'
import { RolesService } from './role.service'
import { v4 as uuidv4 } from 'uuid'
import { AuthService } from './auth.service'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { DEFAULT_OAUTH_VALUES, GOOGLE_OAUTH_VERSION, GOOGLE_PROMPTS } from 'src/shared/constants/oauth.constant'
import { parseOAuthState } from 'src/shared/helper/oauth.helper'

@Injectable()
export class GoogleService {
  private oauth2Client

  constructor(private readonly authService: AuthService) {
    this.oauth2Client = new google.auth.OAuth2(
      envConfig.googleClientId,
      envConfig.googleClientSecret,
      envConfig.googleRedirectUrl,
    )
  }
  async handleCallback(params: { code: string; state: string }) {
    return await this.googleCallback(params)
  }
  /**
   * Generate Google OAuth2 authorization URL
   * @param {GoogleAuthStateType} payload - Object containing client `userAgent` and `ip` for state tracking
   * @returns {{ url: string }} Object containing the Google OAuth2 authorization URL
   */
  async getAuthorizationUrl({ userAgent, ip }: AuthStateType) {
    const state = Buffer.from(JSON.stringify({ userAgent, ip })).toString('base64') // Encode state to base64

    const url = this.oauth2Client.generateAuthUrl({
      access_type: envConfig.googleOAuthAccessType,
      scope: envConfig.googleOAuthScopes,
      include_granted_scopes: true,
      state,
      prompt: GOOGLE_PROMPTS.CONSENT,
    })

    return { url }
  }
  /**
   * Handles Google OAuth2 callback by exchanging the code for tokens,
   * retrieving user info, creating the user if not exists, registering the device,
   * and returning access and refresh tokens.
   *
   * @param {Object} params - The callback parameters.
   * @param {string} params.code - Authorization code from Google.
   * @param {string} params.state - Encoded state (contains userAgent & IP).
   * @returns {Promise<{ accessToken: string, refreshToken: string }>} Tokens for authenticated session.
   * @throws {Error} If email is missing or any step in the flow fails.
   */
  async googleCallback({ code, state }: { code: string; state: string }) {
    const { userAgent, ip } = parseOAuthState(state)

    // Step 1: Exchange authorization code for Google access tokens
    const { tokens } = await this.oauth2Client.getToken(code)
    this.oauth2Client.setCredentials(tokens)

    // Step 2: Retrieve user info from Google APIs
    const oauth2 = google.oauth2({ auth: this.oauth2Client, version: GOOGLE_OAUTH_VERSION })
    const { data: userInfo } = await oauth2.userinfo.get()

    // Step 3: Ensure the user has an email (required to create account)
    if (!userInfo.email) {
      throw new Error(ERROR_MESSAGE.AUTH.GOOGLE_EMAIL_NOT_FOUND)
    }
    // Step 4: Look up existing user in the system
    const user = await this.authService.createOAuthUserIfNotExist(
      userInfo.email ?? '',
      userInfo.name ?? DEFAULT_OAUTH_VALUES.FULL_NAME,
      userInfo.picture ?? DEFAULT_OAUTH_VALUES.AVATAR,
    ) // use undefined because Google may change the field continuously -> avoid runtime errors

    // Step 6: Register device info for the user
    const device = await this.authService.registerDevice(user.id, userAgent, ip)

    await this.authService.deleteRefreshTokensForDevice(user.id, device.id)

    // Step 7: Return access & refresh tokens for the client
    return this.authService.generateAccessAndRefreshToken({
      userId: user.id,
      email: user.email,
      deviceId: device.id,
      roleId: user.role.id,
      roleName: user.role.name,
    })
  }
}
