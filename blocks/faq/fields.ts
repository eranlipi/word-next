import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'faq', label: { en: 'Questions and answers', he: 'שאלות ותשובות' }, icon: '?', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'Common questions', he: 'שאלות נפוצות' } },
    {
      name: 'items', label: { en: 'Questions', he: 'שאלות' }, type: 'array', defaultValue: { en: [{ question: 'A sample question?', answer: 'Write the answer here.' }], he: [{ question: 'שאלה לדוגמה?', answer: 'כאן כותבים את התשובה.' }] },
      fields: [{ name: 'question', label: { en: 'Question', he: 'שאלה' }, type: 'text', required: true }, { name: 'answer', label: { en: 'Answer', he: 'תשובה' }, type: 'textarea', required: true }],
    },
  ],
})
