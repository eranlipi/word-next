import { NextResponse, type NextRequest } from 'next/server'
import { SETUP_COOKIE } from './lib/setup-code'

/**
 * The admin opens in the site's language. Without this, Payload would follow each browser's language,
 * and people on the same team would see different screens. Whoever picks a language in the user menu keeps it.
 */
export const adminLanguage = (lang: string) => (request: NextRequest) => {
  // The link that lets the owner create the first manager, when SETUP_CODE is set. The code moves from the address to a cookie.
  const code = request.nextUrl.searchParams.get('setup')
  if (code && process.env.SETUP_CODE) {
    const clean = request.nextUrl.clone()
    clean.searchParams.delete('setup')
    const response = NextResponse.redirect(new URL(`${clean.pathname}${clean.search}`, process.env.SITE_URL || request.url))
    response.cookies.set(SETUP_COOKIE, code, { httpOnly: true, sameSite: 'lax', maxAge: 3600, path: '/' })
    return response
  }
  if (request.cookies.has('payload-lng')) return NextResponse.next()
  const headers = new Headers(request.headers)
  headers.set('accept-language', lang)
  return NextResponse.next({ request: { headers } })
}
