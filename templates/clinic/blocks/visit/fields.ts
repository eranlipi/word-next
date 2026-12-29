import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'visit', label: { en: 'Hours and arrival', he: 'שעות והגעה' }, icon: '⌂', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'When and where', he: 'מתי ואיפה' } },
    {
      name: 'hours', label: { en: 'Opening hours', he: 'שעות פעילות' }, type: 'array', defaultValue: { en: [{ day: 'Monday to Thursday', time: '0:00 to 0:00' }], he: [{ day: 'ראשון עד רביעי', time: '0:00 עד 0:00' }] },
      fields: [{ name: 'day', label: { en: 'Days', he: 'ימים' }, type: 'text', required: true }, { name: 'time', label: { en: 'Hours', he: 'שעות' }, type: 'text', required: true }],
    },
    { name: 'arrival', label: { en: 'Parking, transport and access', he: 'חניה, תחבורה ונגישות' }, type: 'textarea', admin: { description: { en: 'The address and phone come from Settings, Contact details', he: 'הכתובת והטלפון מגיעים מההגדרות, פרטי קשר' } } },
    { name: 'mapLabel', label: { en: 'Text of the map link', he: 'טקסט הקישור למפה' }, type: 'text', defaultValue: { en: 'Open in Google Maps', he: 'פתיחה בגוגל מפות' } },
  ],
})
