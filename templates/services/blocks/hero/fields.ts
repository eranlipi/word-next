import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'hero', label: { en: 'Hero', he: 'פתיח' }, icon: '★', category: { en: 'Layout', he: 'מבנה' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'Something broke? We fix it today', he: 'משהו התקלקל? נתקן עוד היום' } },
    { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea', defaultValue: { en: 'What you fix, for whom, and how fast.', he: 'מה מתקנים, למי, וכמה מהר.' } },
    { name: 'callLabel', label: { en: 'Text above the phone number', he: 'טקסט מעל מספר הטלפון' }, type: 'text', defaultValue: { en: 'Call and talk to a professional', he: 'מתקשרים ומדברים עם בעל מקצוע' }, admin: { description: { en: 'The number itself comes from Settings, Contact details', he: 'המספר עצמו מגיע מההגדרות, פרטי קשר' } } },
    { name: 'hours', label: { en: 'Opening hours', he: 'שעות פעילות' }, type: 'text' },
    { name: 'buttonLabel', label: { en: 'Button text', he: 'טקסט הכפתור' }, type: 'text' },
    { name: 'buttonLink', label: { en: 'Button link', he: 'קישור הכפתור' }, type: 'text', admin: { description: { en: 'Such as /contact or https://example.com', he: 'למשל /contact או https://example.com' } } },
    { name: 'image', label: { en: 'Image', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never },
  ],
})
