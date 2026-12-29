import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'contact-form', label: { en: 'Contact form', he: 'טופס יצירת קשר' }, icon: '✉', category: { en: 'Modules', he: 'מודולים' }, module: 'forms',
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'Get in touch', he: 'יצירת קשר' } },
    { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
    { name: 'consent', label: { en: 'Consent text', he: 'נוסח ההסכמה' }, type: 'textarea', admin: { description: { en: 'Empty: no consent box. Filled in: visitors must tick it before sending.', he: 'ריק: אין תיבת הסכמה. כתוב: חובה לסמן אותה כדי לשלוח.' } } },
  ],
})
