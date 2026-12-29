import { he } from './he'

/** The admin's languages. "en" is the source and has no dictionary. */
export const LANGUAGES = { en: 'English', he: 'עברית' } as const
export type Lang = keyof typeof LANGUAGES
export type Word = keyof typeof he
/** Text in one language, or in several: 'Price' or { en: 'Price', he: 'מחיר' }. */
export type Text = string | Record<string, string>

const dictionaries: Record<Exclude<Lang, 'en'>, Record<Word, string>> = { he }
const RTL = new Set(['he', 'ar', 'fa'])

export const isRTL = (lang: string) => RTL.has(lang)

/** The text in the given language. Falls back to English, then to whatever there is. */
export const say = (text: unknown, lang: string): string => {
  if (typeof text === 'string') return text
  if (!text || typeof text !== 'object') return ''
  const t = text as Record<string, string>
  return t[lang] ?? t.en ?? Object.values(t)[0] ?? ''
}

type Vars = Record<string, string | number>
// "Posts" becomes "posts" inside an English sentence. Names such as "FAQs" keep their letters.
const inSentence = (v: string) => (/^\p{Lu}\p{Ll}/u.test(v) ? v[0].toLowerCase() + v.slice(1) : v)
const fill = (text: string, english: boolean, vars?: Vars) =>
  vars
    ? text.replace(/\{(\w+)\}/g, (whole, k: string, at: number) => {
        if (!Object.hasOwn(vars, k)) return whole
        const v = String(vars[k])
        return english && at > 0 && (k === 'singular' || k === 'plural') ? inSentence(v) : v
      })
    : text

/** words('he')('Save') gives "שמירה". */
export const words = (lang: string) => (key: Word, vars?: Vars): string => {
  const translated = dictionaries[lang as 'he']?.[key]
  return fill(translated ?? key.split('|')[0], !translated, vars)
}
export type Words = ReturnType<typeof words>

/** One of the core's own texts in every language, for Payload's labels. */
export const all = (key: Word, vars?: Vars): Record<string, string> =>
  Object.fromEntries(Object.keys(LANGUAGES).map((lang) => [lang, words(lang)(key, vars)]))

/** Is this { en: …, he: … } rather than a real value? */
const isMultilingual = (v: unknown): v is Record<string, unknown> =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v) && 'en' in (v as object) && Object.keys(v as object).every((k) => k in LANGUAGES)

type AnyField = Record<string, unknown>

/** Sample text in a new block follows the language of the site, not of the person editing. */
export function pickDefaults<T>(fields: T[], lang: string): T[] {
  return fields.map((field) => {
    const f = { ...(field as AnyField) }
    if (isMultilingual(f.defaultValue)) f.defaultValue = f.defaultValue[lang] ?? f.defaultValue.en
    if (Array.isArray(f.fields)) f.fields = pickDefaults(f.fields as AnyField[], lang)
    if (Array.isArray(f.tabs)) f.tabs = (f.tabs as AnyField[]).map((t) => ({ ...t, fields: pickDefaults(t.fields as AnyField[], lang) }))
    return f as T
  })
}

/** "Dec 29, 2026, 6:22 PM" in English, "29.12.2026, 18:22" in Hebrew. */
export const shortDate = (value: unknown, lang: string, timeZone?: string): string =>
  value
    ? new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : 'en-US', {
        ...(lang === 'he' ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { dateStyle: 'medium', timeStyle: 'short' }), timeZone,
      } as Intl.DateTimeFormatOptions).format(new Date(String(value)))
    : ''
