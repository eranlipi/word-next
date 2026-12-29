import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'cards', label: 'כרטיסים', icon: '▦', category: 'מבנה',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', defaultValue: 'השירותים שלנו' },
    {
      name: 'items', label: 'כרטיסים', type: 'array',
      defaultValue: [{ title: 'כרטיס ראשון', text: 'מה מקבלים כאן' }, { title: 'כרטיס שני', text: 'מה מקבלים כאן' }, { title: 'כרטיס שלישי', text: 'מה מקבלים כאן' }],
      fields: [
        { name: 'title', label: 'כותרת', type: 'text', required: true },
        { name: 'text', label: 'טקסט', type: 'textarea' },
        { name: 'link', label: 'קישור', type: 'text' },
        { name: 'image', label: 'תמונה', type: 'upload', relationTo: 'media' as never },
      ],
    },
  ],
})
