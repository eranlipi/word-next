export const SETUP_COOKIE = 'wn-setup'

/** May this request create the first manager? Without SETUP_CODE anyone may, as in a new WordPress. */
export function maySetUp(headers: Headers | undefined, code = process.env.SETUP_CODE): boolean {
  if (!code) return true
  const cookies = (headers?.get('cookie') ?? '').split(';').map((c) => c.trim())
  return cookies.includes(`${SETUP_COOKIE}=${encodeURIComponent(code)}`)
}
