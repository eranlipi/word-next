import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'booking', label: { en: 'Ask for an appointment', he: 'בקשת תור' }, icon: '✎', category: { en: 'Content', he: 'תוכן' }, module: 'forms',
  fields: [
    {
      name: 'sentence', label: { en: 'The sentence', he: 'המשפט' }, type: 'textarea', required: true,
      defaultValue: { en: 'Hello, my name is {name}. I would like {visit}, preferably {day} {time}. You can call me at {phone} or write to {email}.', he: 'שלום, קוראים לי {name}. אשמח לקבוע {visit}, עדיף {day} {time}. אפשר להתקשר אליי למספר {phone} או לכתוב אל {email}.' },
      admin: { description: { en: 'Visitors fill in the parts in braces: {name} {visit} {day} {time} {phone} {email}. Keep all of them.', he: 'המבקרים ממלאים את החלקים שבסוגריים: {name} {visit} {day} {time} {phone} {email}. חשוב להשאיר את כולם.' } },
    },
    { name: 'visits', label: { en: 'Kinds of visit, one per line', he: 'סוגי ביקור, אחד בכל שורה' }, type: 'textarea', defaultValue: { en: 'a first visit\na follow-up visit\na short phone call', he: 'ביקור ראשון\nביקור המשך\nשיחת טלפון קצרה' }, admin: { description: { en: 'Avoid names of conditions. What people choose is saved with their name.', he: 'עדיף בלי שמות של מצבים רפואיים. הבחירה נשמרת יחד עם השם.' } } },
    { name: 'days', label: { en: 'Days, one per line', he: 'ימים, אחד בכל שורה' }, type: 'textarea', defaultValue: { en: 'on any day\non Monday\non Tuesday\non Wednesday\non Thursday\non Friday', he: 'בכל יום\nביום ראשון\nביום שני\nביום שלישי\nביום רביעי\nביום חמישי' } },
    { name: 'times', label: { en: 'Times, one per line', he: 'שעות, אחת בכל שורה' }, type: 'textarea', defaultValue: { en: 'in the morning\nin the afternoon\nin the evening', he: 'בבוקר\nאחר הצהריים\nבערב' } },
    { name: 'button', label: { en: 'Button text', he: 'טקסט הכפתור' }, type: 'text', required: true, defaultValue: { en: 'Ask for an appointment', he: 'שליחת בקשה לתור' } },
    { name: 'note', label: { en: 'Note under the form', he: 'הערה מתחת לטופס' }, type: 'textarea', defaultValue: { en: 'The appointment is set only after we call you back.', he: 'התור נקבע רק אחרי שחזרנו אליכם.' } },
    { name: 'consent', label: { en: 'Consent text', he: 'נוסח ההסכמה' }, type: 'textarea', admin: { description: { en: 'Empty: no consent box. Filled in: visitors must tick it before sending.', he: 'ריק: אין תיבת הסכמה. כתוב: חובה לסמן אותה כדי לשלוח.' } } },
  ],
})
