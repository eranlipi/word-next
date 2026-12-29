import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'team', label: { en: 'Team', he: 'צוות' }, icon: '☺', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'Who will treat you', he: 'מי יטפל בכם' } },
    {
      name: 'items', label: { en: 'People', he: 'אנשי צוות' }, type: 'array', defaultValue: { en: [{ name: 'Full name', role: 'Profession' }], he: [{ name: 'שם מלא', role: 'מקצוע' }] },
      fields: [
        { name: 'name', label: { en: 'Name', he: 'שם' }, type: 'text', required: true },
        { name: 'role', label: { en: 'Profession and license number', he: 'מקצוע ומספר רישיון' }, type: 'text' },
        { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
        { name: 'image', label: { en: 'Portrait', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never },
      ],
    },
  ],
})
