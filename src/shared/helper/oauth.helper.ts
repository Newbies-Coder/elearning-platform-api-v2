
import { AuthStateType } from 'src/routes/auth/auth.model'
import { DEFAULT_OAUTH_VALUES } from '../constants/oauth.constant'

/**
 * Decode and parse base64-encoded state from OAuth provider
 */
export function parseOAuthState(state: string): Pick<AuthStateType, 'userAgent' | 'ip'> {
  try {
    const decoded = Buffer.from(state, 'base64').toString('utf8')
    const parsed = JSON.parse(decoded) as AuthStateType
    return {
      userAgent: parsed.userAgent || DEFAULT_OAUTH_VALUES.USER_AGENT,
      ip: parsed.ip || DEFAULT_OAUTH_VALUES.IP,
    }
  } catch {
    console.warn('[OAuthCallback] Failed to parse state')
    return {
      userAgent: DEFAULT_OAUTH_VALUES.USER_AGENT,
      ip: DEFAULT_OAUTH_VALUES.IP,
    }
  }
}
