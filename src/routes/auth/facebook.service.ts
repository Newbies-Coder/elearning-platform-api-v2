import { Injectable } from '@nestjs/common'
import { envConfig } from 'src/shared/config'
import { AuthService } from './auth.service'
import { AuthStateType } from './auth.model'
import { DEFAULT_OAUTH_VALUES } from 'src/shared/constants/oauth.constant'
import { ERROR_MESSAGE } from 'src/shared/constants/error-message.constant'
import { parseOAuthState } from 'src/shared/helper/oauth.helper'

@Injectable()
export class FacebookService {
  constructor(private readonly authService: AuthService) {}
  /**
   * Initialize Facebook OAuth2 client
   */
  async handleCallback(params: { code: string; state: string }) {
    return await this.facebookCallback(params)
  }

  /**
   * Generate Facebook OAuth2 authorization URL
   */
  getAuthorizationUrl({ userAgent, ip }: AuthStateType) {
    const state = Buffer.from(JSON.stringify({ userAgent, ip })).toString('base64')

    const url =
      `${envConfig.facebookAuthUrl}?client_id=${envConfig.facebookAppId}` +
      `&redirect_uri=${encodeURIComponent(envConfig.facebookRedirectUrl)}` +
      `&state=${state}&scope=email,public_profile`

    return { url }
  }

  /**
   * Handle Facebook OAuth callback
   */
  async facebookCallback({ code, state }: { code: string; state: string }) {
    // Step 1: Parse state to extract user agent and IP
    const { userAgent, ip } = parseOAuthState(state)

    // Step 2: Exchange code for access token
    const accessToken = await this.exchangeCodeForToken(code)

    // Step 3: Fetch Facebook user info
    const fbUser = await this.getFacebookUser(accessToken)

    // Step 4: Ensure user has an email
    if (!fbUser.email) {
      throw new Error(ERROR_MESSAGE.AUTH.FACEBOOK_EMAIL_NOT_FOUND)
    }

    // Step 5: Create user if not exists
    const user = await this.authService.createOAuthUserIfNotExist(
      fbUser.email,
      fbUser.name ?? DEFAULT_OAUTH_VALUES.FULL_NAME,
      fbUser.picture?.data?.url ?? DEFAULT_OAUTH_VALUES.AVATAR,
    )

    // Step 6: Register or update device info
    const device = await this.authService.registerDevice(user.id, userAgent, ip)

    // Step 7: Clear old refresh tokens for this device
    await this.authService.deleteRefreshTokensForDevice(user.id, device.id)

    // Step 8: Generate access & refresh tokens
    return this.authService.generateAccessAndRefreshToken({
      userId: user.id,
      email: user.email,
      deviceId: device.id,
      roleId: user.role.id,
      roleName: user.role.name,
    })
  }

  /**
   * Exchanges the authorization code received from Facebook OAuth
   * for an access token that can be used to access Facebook APIs.
   *
   * @param {string} code - The authorization code returned from Facebook OAuth after user consent.
   * @returns {Promise<string>} The Facebook access token.
   * @throws {Error} If the token exchange fails or if the access token is not returned.
   */
  private async exchangeCodeForToken(code: string): Promise<string> {
    const url =
      `https://graph.facebook.com/v19.0/oauth/access_token` +
      `?client_id=${envConfig.facebookAppId}` +
      `&client_secret=${envConfig.facebookAppSecret}` +
      `&redirect_uri=${encodeURIComponent(envConfig.facebookRedirectUrl)}` +
      `&code=${code}`

    const res = await fetch(url)
    const data = await res.json()

    if (!res.ok || !data.access_token) {
      throw new Error(ERROR_MESSAGE.AUTH.FACEBOOK_TOKEN_FETCH_FAILED)
    }

    return data.access_token
  }
  /**
   * Fetches Facebook user info using the access token.
   * @param accessToken - Facebook OAuth access token
   * @returns Facebook user data
   * @throws Error if fetch fails
   */
  private async getFacebookUser(accessToken: string): Promise<any> {
    const url = `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`

    const res = await fetch(url)
    const data = await res.json()

    if (!res.ok) {
      throw new Error(ERROR_MESSAGE.AUTH.FACEBOOK_USER_FETCH_FAILED)
    }

    return data
  }
}
