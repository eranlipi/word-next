import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'faq', label: 'שאלות ותשובות', icon: '?', category: 'תוכן',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', defaultValue: 'שאלות נפוצות' },
    {
      name: 'items', label: 'שאלות', type: 'array', defaultValue: [{ question: 'שאלה לדוגמה?', answer: 'כאן כותבים את התשובה.' }],
      fields: [{ name: 'question', label: 'שאלה', type: 'text', required: true }, { name: 'answer', label: 'תשובה', type: 'textarea', required: true }],
    },
  ],
})
