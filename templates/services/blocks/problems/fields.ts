import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'problems', label: { en: 'Problems and prices', he: 'תקלות ומחירים' }, icon: '☷', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'What went wrong?', he: 'מה התקלקל?' } },
    {
      name: 'items', label: { en: 'Problems', he: 'תקלות' }, type: 'array',
      admin: { description: { en: 'In the words customers use on the phone', he: 'במילים שהלקוחות אומרים בטלפון' } },
      defaultValue: {
        en: [{ problem: 'The tap keeps dripping', work: 'We replace the washer or the tap', price: 'from $00' }, { problem: 'The drain is blocked', work: 'We clear it and check why it happened', price: 'from $00' }],
        he: [{ problem: 'הברז מטפטף', work: 'מחליפים אטם או את הברז כולו', price: 'החל מ-000 ₪' }, { problem: 'יש סתימה', work: 'פותחים אותה ובודקים למה היא קרתה', price: 'החל מ-000 ₪' }],
      },
      fields: [
        { name: 'problem', label: { en: 'Problem', he: 'תקלה' }, type: 'text', required: true },
        { name: 'work', label: { en: 'What you do', he: 'מה עושים' }, type: 'textarea' },
        { name: 'price', label: { en: 'Price', he: 'מחיר' }, type: 'text' },
      ],
    },
    { name: 'note', label: { en: 'Note about prices', he: 'הערה על המחירים' }, type: 'textarea' },
  ],
})
