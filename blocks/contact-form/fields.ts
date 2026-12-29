import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'contact-form', label: 'טופס יצירת קשר', icon: '✉', category: 'מודולים', module: 'forms',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', defaultValue: 'יצירת קשר' },
    { name: 'text', label: 'טקסט', type: 'textarea' },
    { name: 'consent', label: 'נוסח ההסכמה', type: 'textarea', admin: { description: 'ריק: אין תיבת הסכמה. כתוב: חובה לסמן אותה כדי לשלוח.' } },
  ],
})
