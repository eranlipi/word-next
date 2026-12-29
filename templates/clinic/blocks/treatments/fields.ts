import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'treatments', label: { en: 'Treatments', he: 'טיפולים' }, icon: '✚', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'What we treat', he: 'במה אנחנו מטפלים' } },
    {
      name: 'items', label: { en: 'Treatments', he: 'טיפולים' }, type: 'array',
      admin: { description: { en: 'Describe what happens in the visit. Do not promise results.', he: 'כותבים מה קורה בטיפול, בלי להבטיח תוצאות.' } },
      defaultValue: { en: [{ name: 'Treatment', text: 'What happens in the visit.', length: '00 minutes' }, { name: 'Another treatment', text: 'What happens in the visit.', length: '00 minutes' }], he: [{ name: 'טיפול', text: 'מה קורה בטיפול.', length: '00 דקות' }, { name: 'עוד טיפול', text: 'מה קורה בטיפול.', length: '00 דקות' }] },
      fields: [
        { name: 'name', label: { en: 'Name', he: 'שם' }, type: 'text', required: true },
        { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
        { name: 'length', label: { en: 'Length or price', he: 'משך או מחיר' }, type: 'text' },
      ],
    },
  ],
})
