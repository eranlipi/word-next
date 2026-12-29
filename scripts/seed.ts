// Fills an empty site with a small example: home page, contact page, one post and a menu.
// Everything here is sample text to replace. It refuses to run on a site that already has pages.
import config from '@payload-config'
import { getPayload } from 'payload'
import { lang } from '../site.locale'

const payload = await getPayload({ config })
const published = { _status: 'published' as const }
const paragraph = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] })

if ((await payload.count({ collection: 'pages' })).totalDocs > 0) {
  console.log('The site already has pages. Nothing was changed.')
  process.exit(0)
}

const text = {
  en: {
    siteName: 'The new site', menu: 'Main menu', home: 'Home', blog: 'Blog', contact: 'Contact', button: 'Get in touch',
    contactTitle: 'We would love to hear from you', contactText: 'Leave your details and we will get back to you soon.',
    heroTitle: 'The main headline of the site', heroText: 'One sentence about what the business does and for whom. Click here in the editor to change it.',
    cards: 'What we do', services: ['First service', 'Second service', 'Third service'], service: 'What the customer gets, in one sentence.', latest: 'From the blog', cta: 'Ready to start?',
    post: 'The first post', excerpt: 'A sample post. Edit it or move it to the trash.', body: 'This is a sample post. Open it in the admin and click the text to edit it.',
  },
  he: {
    siteName: 'האתר החדש', menu: 'תפריט ראשי', home: 'עמוד הבית', blog: 'בלוג', contact: 'צור קשר', button: 'יצירת קשר',
    contactTitle: 'נשמח לשמוע ממך', contactText: 'משאירים פרטים ונחזור בהקדם.',
    heroTitle: 'הכותרת הראשית של האתר', heroText: 'משפט אחד שמסביר מה העסק עושה ולמי. לוחצים כאן בעורך ומחליפים את הטקסט.',
    cards: 'מה אנחנו עושים', services: ['שירות ראשון', 'שירות שני', 'שירות שלישי'], service: 'מה הלקוח מקבל, במשפט אחד.', latest: 'מהבלוג', cta: 'רוצים להתחיל?',
    post: 'הפוסט הראשון', excerpt: 'פוסט לדוגמה. אפשר לערוך או להעביר לאשפה.', body: 'זה פוסט לדוגמה. נכנסים לממשק הניהול, פותחים אותו ולוחצים על הטקסט כדי לערוך.',
  },
}[lang]

const contact = await payload.create({ collection: 'pages', data: { title: text.contact, slug: 'contact', ...published, layout: [{ blockType: 'contact-form', title: text.contactTitle, text: text.contactText }] } as never })
const home = await payload.create({
  collection: 'pages',
  data: {
    title: text.home, slug: 'home', ...published,
    layout: [
      { blockType: 'hero', title: text.heroTitle, text: text.heroText, buttonLabel: text.button, buttonLink: '/contact' },
      { blockType: 'cards', title: text.cards, items: text.services.map((title) => ({ title, text: text.service })) },
      { blockType: 'latest-posts', title: text.latest, count: 3 },
      { blockType: 'cta', title: text.cta, buttonLabel: text.button, buttonLink: '/contact' },
    ],
  } as never,
})
await payload.create({
  collection: 'posts',
  data: { title: text.post, excerpt: text.excerpt, ...published, layout: [{ blockType: 'text', content: { type: 'doc', content: [paragraph(text.body)] } }] } as never,
})
await payload.updateGlobal({ slug: 'settings', data: { siteName: text.siteName, homepage: home.id } as never })
await payload.create({
  collection: 'menus',
  data: {
    name: text.menu, location: 'header',
    items: [{ label: text.home, page: { relationTo: 'pages', value: home.id } }, { label: text.blog, url: '/blog' }, { label: text.contact, page: { relationTo: 'pages', value: contact.id } }],
  } as never,
})
console.log('✔ The example is ready. Open http://localhost:3000')
process.exit(0)
