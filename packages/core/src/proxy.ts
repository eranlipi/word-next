import { NextResponse, type NextRequest } from 'next/server'

/**
 * The admin opens in the site's language. Without this, Payload would follow each browser's language,
 * and people on the same team would see different screens. Whoever picks a language in the user menu keeps it.
 */
export const adminLanguage = (lang: string) => (request: NextRequest) => {
  if (request.cookies.has('payload-lng')) return NextResponse.next()
  const headers = new Headers(request.headers)
  headers.set('accept-language', lang)
  return NextResponse.next({ request: { headers } })
}
