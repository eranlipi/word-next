import { definePlugin } from '@word-next/core'
import { calendarFile } from './calendar'

const media = 'media' as never

export default definePlugin({
  slug: 'events',
  label: { en: 'Events', he: 'אירועים' },
  description: { en: 'Events with a date and a place, a block of what is coming up, and add to calendar.', he: 'אירועים עם תאריך ומקום, בלוק של האירועים הקרובים והוספה ליומן.' },
  version: '0.1.0',
  author: 'word-next',
  content: [
    {
      slug: 'events', singular: { en: 'Event', he: 'אירוע' }, plural: { en: 'Events', he: 'אירועים' }, path: 'events', sort: '-startsAt',
      fields: [
        { name: 'startsAt', label: { en: 'Starts', he: 'התחלה' }, type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', label: { en: 'Ends', he: 'סיום' }, type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'place', label: { en: 'Place', he: 'מקום' }, type: 'text' },
        { name: 'price', label: { en: 'Price', he: 'מחיר' }, type: 'text' },
        { name: 'signUpLink', label: { en: 'Sign-up link', he: 'קישור להרשמה' }, type: 'text' },
        { name: 'excerpt', label: { en: 'Excerpt', he: 'תקציר' }, type: 'textarea' },
        { name: 'image', label: { en: 'Main image', he: 'תמונה ראשית' }, type: 'upload', relationTo: media },
      ],
    },
  ],
  settings: [{ name: 'signUpLabel', label: { en: 'Text of the sign-up button', he: 'טקסט כפתור ההרשמה' }, type: 'text', admin: { description: { en: 'Empty: "Sign up"', he: 'ריק: "הרשמה"' } } }],
  // /api/plugins/events/calendar/12 answers with a calendar file
  endpoints: [{ path: '/calendar/:id', method: 'get', handler: calendarFile }],
})
