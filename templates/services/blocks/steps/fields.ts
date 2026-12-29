import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'steps', label: { en: 'What happens next', he: 'איך זה עובד' }, icon: '⑶', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'After you call', he: 'מה קורה אחרי שמתקשרים' } },
    {
      name: 'items', label: { en: 'Steps, in order', he: 'שלבים, לפי הסדר' }, type: 'array',
      defaultValue: {
        en: [{ title: 'You describe the problem', text: 'What happens at this step.' }, { title: 'We come at the time we agreed', text: 'What happens at this step.' }, { title: 'You approve the price before we start', text: 'What happens at this step.' }],
        he: [{ title: 'מספרים מה קרה', text: 'מה קורה בשלב הזה.' }, { title: 'מגיעים בשעה שנקבעה', text: 'מה קורה בשלב הזה.' }, { title: 'מאשרים מחיר לפני שמתחילים', text: 'מה קורה בשלב הזה.' }],
      },
      fields: [{ name: 'title', label: { en: 'Step', he: 'שלב' }, type: 'text', required: true }, { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' }],
    },
  ],
})
