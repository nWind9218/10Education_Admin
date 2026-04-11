import instance from '@/api/instance'

const baseURL = 'auth'

/**
 * Get current session - Used to check if user is logged in
 * @returns session with user info (cookie-based, no token)
 */
export const getSession = async () => {
  try {
    const response = await instance.get(`${baseURL}/get-session`)
    return response.data
  } catch (error) {
    return null
  }
}

/**
 * Sign in with Google SSO (Better Auth)
 * Returns redirect URL to Google OAuth provider
 * @param callbackURL - Optional URL to redirect after successful auth
 */
export const signInGoogle = async (callbackURL?: string) => {
  const response = await instance.post(`${baseURL}/sign-in/social`, {
    provider: 'google',
    callbackURL: callbackURL || window.location.origin,
  })
  return response.data
}

/**
 * Sign out / Logout (Better Auth)
 * Clears session cookie server-side
 */
export const signOut = async () => {
  const response = await instance.post(`${baseURL}/sign-out`)
  return response.data
}
