import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'hero', label: { en: 'Hero', he: 'פתיח' }, icon: '★', category: { en: 'Layout', he: 'מבנה' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'The headline of the page', he: 'הכותרת של העמוד' } },
    { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea', defaultValue: { en: 'One or two sentences about what people get here.', he: 'משפט או שניים שמסבירים מה מקבלים כאן.' } },
    { name: 'buttonLabel', label: { en: 'Button text', he: 'טקסט הכפתור' }, type: 'text' },
    { name: 'buttonLink', label: { en: 'Button link', he: 'קישור הכפתור' }, type: 'text', admin: { description: { en: 'Such as /contact or https://example.com', he: 'למשל /contact או https://example.com' } } },
    { name: 'image', label: { en: 'Image', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never },
  ],
})
