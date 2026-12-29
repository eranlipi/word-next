import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'upcoming-events', label: { en: 'Upcoming events', he: 'אירועים קרובים' }, icon: '▦', category: { en: 'Plugins', he: 'תוספים' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'Coming up', he: 'האירועים הקרובים' } },
    { name: 'count', label: { en: 'How many events', he: 'כמה אירועים' }, type: 'number', min: 1, max: 20, defaultValue: 3, required: true },
  ],
})
