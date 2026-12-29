// Fills an empty site with the clinic template's sample pages: home, contact, one post and a menu.
// The clinic, people, address and hours are made up. It refuses to run on a site that already has pages.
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
    siteName: 'Sample Clinic', phone: '555-0100', address: '1 Sample Street, Sample Town', menu: 'Main menu', home: 'Home', contact: 'Contact',
    hero: { title: 'Physiotherapy with time to listen', text: 'Every visit is one to one, with the same therapist from start to finish.' },
    treatments: { title: 'What we treat', items: [['Back and neck pain', 'We check how you move, treat by hand and build a short exercise plan with you.', '00 minutes'], ['Recovery after surgery', 'We work from your surgeon’s instructions and go at your pace.', '00 minutes'], ['Sports injuries', 'We treat the injury and plan your way back to training.', '00 minutes'], ['Home visits', 'For people who find it hard to reach the clinic.', 'by arrangement']] },
    team: { title: 'Who will treat you', items: [['Therapist’s full name', 'Physiotherapist, license 00-00000', 'One or two sentences about experience and approach.'], ['Therapist’s full name', 'Physiotherapist, license 00-00000', 'One or two sentences about experience and approach.'], ['Office manager’s full name', 'Appointments and referrals', 'The person who will probably answer the phone.']] },
    visit: { title: 'When and where', hours: [['Monday to Thursday', '0:00 to 0:00'], ['Friday', '0:00 to 0:00'], ['Weekend', 'Closed']], arrival: 'Write here where to park, which bus stops nearby, and whether there is a lift.' },
    faq: { title: 'Before the first visit', items: [['Do I need a referral?', 'Write when a referral is needed and who gives it.'], ['What should I bring?', 'List documents, test results and suitable clothes.'], ['What if I need to cancel?', 'Write how early to tell you and whether there is a fee.']] },
    menuItems: { treatments: 'Treatments', team: 'Team', visit: 'Hours and arrival', blog: 'Articles' },
    contactTitle: 'Write to us', contactText: 'Please do not include medical details here. We will talk about them when we meet.',
    post: 'What happens in a first visit', excerpt: 'So you know what to expect.', body: ['Replace this sample with your own words. Describe the first visit step by step: questions, examination, and what the person leaves with.'],
    footer: 'The content of this site is general information and does not replace medical advice.',
  },
  he: {
    siteName: 'קליניקה לדוגמה', phone: '03-000-0000', address: 'רחוב לדוגמה 1, עיר לדוגמה', menu: 'תפריט ראשי', home: 'בית', contact: 'יצירת קשר',
    hero: { title: 'פיזיותרפיה עם זמן להקשיב', text: 'כל טיפול הוא אחד על אחד, עם אותו מטפל מההתחלה ועד הסוף.' },
    treatments: { title: 'במה אנחנו מטפלים', items: [['כאבי גב וצוואר', 'בודקים איך אתם זזים, מטפלים ידנית ובונים יחד תוכנית תרגול קצרה.', '00 דקות'], ['שיקום אחרי ניתוח', 'עובדים לפי הנחיות המנתח ובקצב שלכם.', '00 דקות'], ['פציעות ספורט', 'מטפלים בפציעה ומתכננים את החזרה לאימונים.', '00 דקות'], ['ביקורי בית', 'למי שקשה להגיע לקליניקה.', 'בתיאום מראש']] },
    team: { title: 'מי יטפל בכם', items: [['שם מלא של המטפלת', 'פיזיותרפיסטית, רישיון 00-00000', 'משפט או שניים על הניסיון ועל הגישה.'], ['שם מלא של המטפל', 'פיזיותרפיסט, רישיון 00-00000', 'משפט או שניים על הניסיון ועל הגישה.'], ['שם מלא של מנהלת הקליניקה', 'תורים והפניות', 'כנראה הקול שתשמעו בטלפון.']] },
    visit: { title: 'מתי ואיפה', hours: [['ראשון עד רביעי', '0:00 עד 0:00'], ['חמישי', '0:00 עד 0:00'], ['שישי ושבת', 'סגור']], arrival: 'כותבים כאן איפה חונים, איזה אוטובוס עוצר קרוב, ואם יש מעלית.' },
    faq: { title: 'לפני הביקור הראשון', items: [['צריך הפניה?', 'כותבים מתי צריך הפניה ומי נותן אותה.'], ['מה להביא?', 'מפרטים מסמכים, תוצאות בדיקות ובגדים מתאימים.'], ['מה אם צריך לבטל?', 'כותבים כמה זמן מראש להודיע, ואם יש תשלום.']] },
    menuItems: { treatments: 'טיפולים', team: 'צוות', visit: 'שעות והגעה', blog: 'מאמרים' },
    contactTitle: 'כתבו לנו', contactText: 'בבקשה לא לכתוב כאן פרטים רפואיים. נדבר עליהם כשניפגש.',
    post: 'מה קורה בביקור הראשון', excerpt: 'כדי לדעת למה לצפות.', body: ['מחליפים את הדוגמה הזאת במילים שלכם. מתארים את הביקור הראשון לפי הסדר: שאלות, בדיקה, ועם מה יוצאים.'],
    footer: 'התוכן באתר הוא מידע כללי ואינו מחליף ייעוץ רפואי.',
  },
}[lang]

await payload.updateGlobal({ slug: 'appearance', data: { primary: '#861a47', text: '#2a1420', background: '#ffffff', surface: '#f8e9f0', font: 'assistant', radius: 'large', footerText: text.footer } as never })
const contact = await payload.create({ collection: 'pages', data: { title: text.contact, slug: 'contact', ...published, layout: [{ blockType: 'contact-form', title: text.contactTitle, text: text.contactText }] } as never })

// The booking sentence comes from the block's own sample text, so it is written once.
const blocks = (await import('../blocks/booking/fields')).default.fields as { name: string; defaultValue?: Record<string, string> }[]
const booking = Object.fromEntries(blocks.filter((f) => f.defaultValue).map((f) => [f.name, f.defaultValue![lang]]))
const home = await payload.create({
  collection: 'pages',
  data: {
    title: text.home, slug: 'home', ...published,
    layout: [
      { blockType: 'hero', ...text.hero },
      { blockType: 'booking', ...booking },
      { blockType: 'treatments', title: text.treatments.title, items: text.treatments.items.map(([name, body, length]) => ({ name, text: body, length })) },
      { blockType: 'team', title: text.team.title, items: text.team.items.map(([name, role, body]) => ({ name, role, text: body })) },
      { blockType: 'visit', title: text.visit.title, arrival: text.visit.arrival, hours: text.visit.hours.map(([day, time]) => ({ day, time })), mapLabel: { en: 'Open in Google Maps', he: 'פתיחה בגוגל מפות' }[lang] },
      { blockType: 'faq', title: text.faq.title, items: text.faq.items.map(([question, answer]) => ({ question, answer })) },
    ],
  } as never,
})
await payload.create({ collection: 'posts', data: { title: text.post, excerpt: text.excerpt, ...published, layout: [{ blockType: 'text', content: { type: 'doc', content: text.body.map(paragraph) } }] } as never })
await payload.updateGlobal({ slug: 'settings', data: { siteName: text.siteName, homepage: home.id, phone: text.phone, address: text.address } as never })
const m = text.menuItems
await payload.create({
  collection: 'menus',
  data: { name: text.menu, location: 'header', items: [{ label: m.treatments, url: '/#treatments' }, { label: m.team, url: '/#team' }, { label: m.visit, url: '/#visit' }, { label: m.blog, url: '/blog' }, { label: text.contact, page: { relationTo: 'pages', value: contact.id } }] } as never,
})
console.log('✔ The sample is ready. Before you go live, replace the clinic name, people, license numbers, address and hours.')
process.exit(0)
