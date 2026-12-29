import { NextResponse, type NextRequest } from 'next/server'
import { SETUP_COOKIE, maySetUp } from './lib/setup-code'
import { isRTL, LANGUAGES, words } from './lib/words'

/** Shown instead of a registration form that would only refuse. */
const needsSetupLink = (lang: string) => {
  const w = words(lang)
  const html = `<!doctype html><html lang="${lang}" dir="${isRTL(lang) ? 'rtl' : 'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>word-next</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f0f0f1;color:#1d2327;font:16px/1.6 system-ui,sans-serif}main{max-width:26rem;margin:1.5rem;padding:2rem;background:#fff;border:1px solid #c3c4c7}h1{margin:0 0 .5rem;font-size:1.35rem;line-height:1.3}a{color:#2271b1}</style>
<main><h1>${w('This site is waiting for its manager')}</h1><p>${w('The first manager is created only from the setup link. Whoever set up the server has it.')}</p><a href="/admin/login">${w('Already have a user? Sign in')}</a></main></html>`
  return new NextResponse(html, { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}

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
  const chosen = request.cookies.get('payload-lng')?.value
  if (request.nextUrl.pathname === '/admin/create-first-user' && !maySetUp(request.headers)) return needsSetupLink(chosen && Object.hasOwn(LANGUAGES, chosen) ? chosen : lang)
  if (chosen !== undefined) return NextResponse.next()
  const headers = new Headers(request.headers)
  headers.set('accept-language', lang)
  return NextResponse.next({ request: { headers } })
}
