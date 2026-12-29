import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'areas', label: { en: 'Service areas', he: 'אזורי שירות' }, icon: '⌖', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'Where we work', he: 'לאן אנחנו מגיעים' } },
    {
      name: 'items', label: { en: 'Places', he: 'מקומות' }, type: 'array', defaultValue: { en: [{ name: 'Town' }, { name: 'Another town' }], he: [{ name: 'עיר' }, { name: 'עוד עיר' }] },
      fields: [{ name: 'name', label: { en: 'Name', he: 'שם' }, type: 'text', required: true }, { name: 'link', label: { en: 'Link', he: 'קישור' }, type: 'text' }],
    },
    { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
  ],
})
