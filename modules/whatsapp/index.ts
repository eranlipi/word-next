import { defineModule } from '@word-next/core'

export default defineModule({
  slug: 'whatsapp',
  label: 'כפתור וואטסאפ',
  description: 'כפתור קבוע בפינת האתר שפותח שיחת וואטסאפ. מופיע אחרי שמגדירים מספר.',
  version: '0.1.0',
  defaultEnabled: false,
  settings: [
    { name: 'phone', label: 'מספר טלפון', type: 'text', admin: { description: 'למשל 050-1234567' } },
    { name: 'text', label: 'הודעה שמופיעה מראש', type: 'text' },
  ],
})
