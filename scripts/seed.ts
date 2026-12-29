// Fills an empty site with a small example: home page, contact page, one post and a menu.
// Everything here is sample text to replace. It refuses to run on a site that already has pages.
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const published = { _status: 'published' as const }
const paragraph = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] })

if ((await payload.count({ collection: 'pages' })).totalDocs > 0) {
  console.log('The site already has pages. Nothing was changed.')
  process.exit(0)
}

const contact = await payload.create({ collection: 'pages', data: { title: 'צור קשר', slug: 'contact', ...published, layout: [{ blockType: 'contact-form', title: 'נשמח לשמוע ממך', text: 'משאירים פרטים ונחזור בהקדם.' }] } as never })
const home = await payload.create({
  collection: 'pages',
  data: {
    title: 'עמוד הבית', slug: 'home', ...published,
    layout: [
      { blockType: 'hero', title: 'הכותרת הראשית של האתר', text: 'משפט אחד שמסביר מה העסק עושה ולמי. לוחצים כאן בעורך ומחליפים את הטקסט.', buttonLabel: 'יצירת קשר', buttonLink: '/contact' },
      { blockType: 'cards', title: 'מה אנחנו עושים', items: [{ title: 'שירות ראשון', text: 'מה הלקוח מקבל, במשפט אחד.' }, { title: 'שירות שני', text: 'מה הלקוח מקבל, במשפט אחד.' }, { title: 'שירות שלישי', text: 'מה הלקוח מקבל, במשפט אחד.' }] },
      { blockType: 'latest-posts', title: 'מהבלוג', count: 3 },
      { blockType: 'cta', title: 'רוצים להתחיל?', buttonLabel: 'יצירת קשר', buttonLink: '/contact' },
    ],
  } as never,
})
await payload.create({
  collection: 'posts',
  data: { title: 'הפוסט הראשון', excerpt: 'פוסט לדוגמה. אפשר לערוך או להעביר לאשפה.', ...published, layout: [{ blockType: 'text', content: { type: 'doc', content: [paragraph('זה פוסט לדוגמה. נכנסים לממשק הניהול, פותחים אותו ולוחצים על הטקסט כדי לערוך.')] } }] } as never,
})
await payload.updateGlobal({ slug: 'settings', data: { siteName: 'האתר החדש', homepage: home.id } as never })
await payload.create({ collection: 'menus', data: { name: 'תפריט ראשי', location: 'header', items: [{ label: 'בית', page: { relationTo: 'pages', value: home.id } }, { label: 'בלוג', url: '/blog' }, { label: 'צור קשר', page: { relationTo: 'pages', value: contact.id } }] } as never })
console.log('✔ The example is ready. Open http://localhost:3000')
process.exit(0)
