import { createHmac, randomUUID } from 'node:crypto'
import type { Page } from '@playwright/test'

// Test-only values shared with the local backend started by playwright.config.ts.
export const AUTH_SECRET = 'e2e-only-secret-not-used-anywhere-else'
export const AUTH_ISSUER = 'https://e2e.test'
export const AUTH_AUDIENCE = 'jymz-e2e'

function mintToken(user: { id: string; email: string; name: string }): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const body = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({
      sub: user.id,
      iss: AUTH_ISSUER,
      aud: AUTH_AUDIENCE,
      iat: now,
      exp: now + 3600,
      email: user.email,
      emailVerified: true,
      name: user.name,
    }),
  ].join('.')
  return `${body}.${createHmac('sha256', AUTH_SECRET).update(body).digest('base64url')}`
}

/** Stand in for Neon Auth: sign-up opens a session, everything else is real. */
export async function fakeNeonAuth(page: Page): Promise<void> {
  let session: object | null = null
  let token = ''

  await page.route('**/e2e-auth/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/sign-up/email')) {
      const { name, email } = route.request().postDataJSON() as { name: string; email: string }
      const now = new Date().toISOString()
      const user = { id: randomUUID(), name, email, emailVerified: true, createdAt: now, updatedAt: now }
      token = mintToken(user)
      session = {
        user,
        session: {
          id: randomUUID(),
          userId: user.id,
          token,
          createdAt: now,
          updatedAt: now,
          expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        },
      }
      return route.fulfill({ json: { user, token } })
    }
    if (path.endsWith('/request-password-reset')) {
      return route.fulfill({ json: { status: true } })
    }
    if (path.endsWith('/reset-password')) {
      const { token: resetToken } = route.request().postDataJSON() as { token: string }
      return resetToken === 'good-token'
        ? route.fulfill({ json: { status: true } })
        : route.fulfill({ status: 400, json: { code: 'INVALID_TOKEN', message: 'Invalid token' } })
    }
    if (path.endsWith('/get-session')) {
      return route.fulfill({ json: session, headers: token ? { 'set-auth-jwt': token } : {} })
    }
    if (path.endsWith('/token')) {
      return token ? route.fulfill({ json: { token } }) : route.fulfill({ status: 401, json: {} })
    }
    return route.fulfill({ status: 404, json: { message: `Unhandled ${path}` } })
  })
}
