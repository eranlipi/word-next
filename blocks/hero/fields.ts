import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'hero', label: 'פתיח', icon: '★', category: 'מבנה',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', required: true, defaultValue: 'הכותרת של העמוד' },
    { name: 'text', label: 'טקסט', type: 'textarea', defaultValue: 'משפט או שניים שמסבירים מה מקבלים כאן.' },
    { name: 'buttonLabel', label: 'טקסט הכפתור', type: 'text' },
    { name: 'buttonLink', label: 'קישור הכפתור', type: 'text', admin: { description: 'למשל /contact או https://example.com' } },
    { name: 'image', label: 'תמונה', type: 'upload', relationTo: 'media' as never },
  ],
})
