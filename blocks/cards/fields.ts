import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'cards', label: { en: 'Cards', he: 'כרטיסים' }, icon: '▦', category: { en: 'Layout', he: 'מבנה' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'What we do', he: 'השירותים שלנו' } },
    {
      name: 'items', label: { en: 'Cards', he: 'כרטיסים' }, type: 'array',
      defaultValue: {
        en: [{ title: 'First card', text: 'What people get' }, { title: 'Second card', text: 'What people get' }, { title: 'Third card', text: 'What people get' }],
        he: [{ title: 'כרטיס ראשון', text: 'מה מקבלים כאן' }, { title: 'כרטיס שני', text: 'מה מקבלים כאן' }, { title: 'כרטיס שלישי', text: 'מה מקבלים כאן' }],
      },
      fields: [
        { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true },
        { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
        { name: 'link', label: { en: 'Link', he: 'קישור' }, type: 'text' },
        { name: 'image', label: { en: 'Image', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never },
      ],
    },
  ],
})
