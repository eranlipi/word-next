import { lang, timeZone } from '../site.locale'

const locale = { en: 'en', he: 'he-IL' }[lang]
export const formatDate = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }).format(new Date(iso))
