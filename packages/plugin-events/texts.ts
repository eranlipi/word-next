import { lang, timeZone } from '@/site.locale'

/** Words visitors see, in the site's language. */
export const texts = {
  en: { when: 'When', where: 'Where', price: 'Price', signUp: 'Sign up', calendar: 'Add to calendar', none: 'No events are planned right now.', past: 'This event has ended.', upcoming: 'Coming up', earlier: 'Past events' },
  he: { when: 'מתי', where: 'איפה', price: 'מחיר', signUp: 'הרשמה', calendar: 'הוספה ליומן', none: 'אין כרגע אירועים מתוכננים.', past: 'האירוע הסתיים.', upcoming: 'בקרוב', earlier: 'אירועים שהיו' },
}[lang]

const locale = { en: 'en', he: 'he-IL' }[lang]
const day = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone })
const hour = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone })

export const whenText = (start: string, end?: string | null) => {
  const [a, b] = [new Date(start), end ? new Date(end) : null]
  const from = `${day.format(a)}, ${hour.format(a)}`
  if (!b || b <= a) return from
  return day.format(a) === day.format(b) ? `${from}–${hour.format(b)}` : `${from} – ${day.format(b)}, ${hour.format(b)}`
}
