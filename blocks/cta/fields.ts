import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'cta', label: 'קריאה לפעולה', icon: '➤', category: 'מבנה',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', required: true, defaultValue: 'רוצים לשמוע עוד?' },
    { name: 'text', label: 'טקסט', type: 'textarea' },
    { name: 'buttonLabel', label: 'טקסט הכפתור', type: 'text', required: true, defaultValue: 'יצירת קשר' },
    { name: 'buttonLink', label: 'קישור הכפתור', type: 'text', required: true, defaultValue: '/contact' },
  ],
})
