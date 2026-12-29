import { adminLanguage } from '@word-next/core/proxy'
import { lang } from './site.locale'

export const proxy = adminLanguage(lang)
export const config = { matcher: ['/admin/:path*', '/api/:path*', '/preview'] }
