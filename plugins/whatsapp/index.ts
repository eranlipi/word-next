import { definePlugin } from '@word-next/core'

export default definePlugin({
  slug: 'whatsapp',
  label: { en: 'WhatsApp button', he: 'כפתור וואטסאפ' },
  description: { en: 'A fixed button in the corner of the site that opens a WhatsApp chat. It appears once you set a number.', he: 'כפתור קבוע בפינת האתר שפותח שיחת וואטסאפ. מופיע אחרי שמגדירים מספר.' },
  version: '0.1.0',
  author: 'word-next',
  defaultEnabled: false,
  settings: [
    { name: 'phone', label: { en: 'Phone number', he: 'מספר טלפון' }, type: 'text', admin: { description: { en: 'With the country code, such as +44 20 7946 0000', he: 'למשל 050-1234567' } } },
    { name: 'text', label: { en: 'Message filled in for the visitor', he: 'הודעה שמופיעה מראש' }, type: 'text' },
  ],
})
