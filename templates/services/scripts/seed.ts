// Fills an empty site with the services template's sample pages: home, contact, one post and a menu.
// The business, phone number, prices and places are made up. It refuses to run on a site that already has pages.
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
    siteName: 'Sample Home Repairs', phone: '555-0100', visit: 'visit price', price: '$00', menu: 'Main menu', home: 'Home', contact: 'Contact', prices: 'Prices', areas: 'Areas', blog: 'Advice',
    hero: { title: 'Leak, blockage or no power?', text: 'Plumbing and electrical repairs for homes. A professional answers the phone, not a call center.', callLabel: 'Call now', hours: 'Monday to Friday, 8 am to 6 pm', buttonLabel: 'Or leave your details and we will call you' },
    problems: {
      title: 'What went wrong?', note: 'Every visit costs {{visit price}}, and it comes off the price of the repair. We tell you the final price before we start.',
      items: [['The tap keeps dripping', 'We replace the washer, or the tap if it is worn out', 'from $00'], ['The drain is blocked', 'We clear it and check why it happened', 'from $00'], ['The power keeps cutting out', 'We find the faulty circuit or appliance', 'from $00'], ['There is no hot water', 'We check the heater, the thermostat and the wiring', 'from $00'], ['A wall is damp', 'We locate the leak before opening anything', 'by quote']],
    },
    steps: { title: 'After you call', items: [['You tell us what happened', 'A photo on WhatsApp helps us bring the right parts.'], ['We set a time', 'You get a message when the professional is on the way.'], ['You approve the price', 'Only then do we start. If you say no, you pay for the visit only.']] },
    places: ['First town', 'Second town', 'Third town', 'Fourth town', 'Fifth town', 'Sixth town'], placesTitle: 'Where we work', placesText: 'Not on the list? Call and ask. It often depends on the day.',
    faq: { title: 'Before you call', items: [['Do you come on the same day?', 'Write your real answer here, including the days when you cannot.'], ['Is there a warranty on the work?', 'Write how long it lasts and what it covers.'], ['How can I pay?', 'List the ways to pay, and whether you give a receipt.']] },
    form: { title: 'Prefer that we call you?', text: 'Write what happened and when it is a good time to call.' },
    post: 'What to do about a leak until we arrive', excerpt: 'Three things that reduce the damage.', body: ['Close the main water valve. In most homes it is next to the water meter.', 'If water is near sockets or the electrical panel, keep away from it and call a professional.', 'Move what you can out of the water, and take photos for the insurance.'],
    done: 'the business name, phone number, prices, hours and places',
  },
  he: {
    siteName: 'תיקוני בית לדוגמה', phone: '050-000-0000', visit: 'מחיר ביקור', price: '000 ₪', menu: 'תפריט ראשי', home: 'בית', contact: 'יצירת קשר', prices: 'מחירים', areas: 'אזורי שירות', blog: 'עצות',
    hero: { title: 'נזילה, סתימה או קצר?', text: 'תיקוני אינסטלציה וחשמל לבית. מי שעונה לטלפון הוא בעל מקצוע, לא מוקד.', callLabel: 'מתקשרים עכשיו', hours: 'ראשון עד חמישי, 8:00 עד 18:00', buttonLabel: 'או משאירים פרטים ונחזור אליכם' },
    problems: {
      title: 'מה התקלקל?', note: 'כל ביקור עולה {{מחיר ביקור}}, והסכום יורד ממחיר התיקון. את המחיר הסופי אומרים לפני שמתחילים.',
      items: [['הברז מטפטף', 'מחליפים אטם, או את הברז אם הוא שחוק', 'החל מ-000 ₪'], ['יש סתימה', 'פותחים אותה ובודקים למה היא קרתה', 'החל מ-000 ₪'], ['החשמל קופץ', 'מוצאים את המעגל או את המכשיר התקול', 'החל מ-000 ₪'], ['אין מים חמים', 'בודקים את הדוד, התרמוסטט והחיווט', 'החל מ-000 ₪'], ['יש רטיבות בקיר', 'מאתרים את הנזילה לפני שפותחים משהו', 'לפי הצעה']],
    },
    steps: { title: 'מה קורה אחרי שמתקשרים', items: [['מספרים לנו מה קרה', 'תמונה בוואטסאפ עוזרת להגיע עם החלקים הנכונים.'], ['קובעים שעה', 'מקבלים הודעה כשבעל המקצוע יוצא לדרך.'], ['מאשרים את המחיר', 'רק אז מתחילים. לא מתאים? משלמים על הביקור בלבד.']] },
    places: ['עיר ראשונה', 'עיר שנייה', 'עיר שלישית', 'עיר רביעית', 'עיר חמישית', 'עיר שישית'], placesTitle: 'לאן אנחנו מגיעים', placesText: 'לא מצאתם את העיר שלכם? כדאי להתקשר ולשאול. זה תלוי גם ביום.',
    faq: { title: 'לפני שמתקשרים', items: [['מגיעים באותו יום?', 'כותבים כאן את התשובה האמיתית, כולל הימים שבהם זה לא אפשרי.'], ['יש אחריות על העבודה?', 'כותבים לכמה זמן ומה היא כוללת.'], ['איך משלמים?', 'מפרטים את דרכי התשלום, ואם מקבלים קבלה.']] },
    form: { title: 'עדיף שנתקשר אליכם?', text: 'כותבים מה קרה ומתי נוח לדבר.' },
    post: 'מה עושים עם נזילה עד שמגיעים', excerpt: 'שלושה דברים שמקטינים את הנזק.', body: ['סוגרים את הברז הראשי. ברוב הבתים הוא ליד שעון המים.', 'אם יש מים ליד שקעים או ליד לוח החשמל, מתרחקים ומתקשרים לבעל מקצוע.', 'מזיזים מהמים את מה שאפשר, ומצלמים עבור הביטוח.'],
    done: 'the business name, phone number, prices, hours and places',
  },
}[lang]

await payload.updateGlobal({ slug: 'appearance', data: { primary: '#005f56', text: '#10231f', background: '#ffffff', surface: '#e9f1ee', font: 'assistant', radius: 'none' } as never })
const form = { blockType: 'contact-form', ...text.form }
const contact = await payload.create({ collection: 'pages', data: { title: text.contact, slug: 'contact', ...published, layout: [form] } as never })
const home = await payload.create({
  collection: 'pages',
  data: {
    title: text.home, slug: 'home', ...published,
    layout: [
      { blockType: 'hero', ...text.hero, buttonLink: '/contact' },
      { blockType: 'problems', ...text.problems, items: text.problems.items.map(([problem, work, price]) => ({ problem, work, price })) },
      { blockType: 'steps', title: text.steps.title, items: text.steps.items.map(([title, body]) => ({ title, text: body })) },
      { blockType: 'areas', title: text.placesTitle, text: text.placesText, items: text.places.map((name) => ({ name })) },
      { blockType: 'faq', title: text.faq.title, items: text.faq.items.map(([question, answer]) => ({ question, answer })) },
      form,
    ],
  } as never,
})
await payload.create({ collection: 'posts', data: { title: text.post, excerpt: text.excerpt, ...published, layout: [{ blockType: 'text', content: { type: 'doc', content: text.body.map(paragraph) } }] } as never })
await payload.updateGlobal({ slug: 'settings', data: { siteName: text.siteName, homepage: home.id, phone: text.phone, values: [{ key: text.visit, value: text.price }] } as never })
await payload.create({
  collection: 'menus',
  data: { name: text.menu, location: 'header', items: [{ label: text.prices, url: '/#prices' }, { label: text.areas, url: '/#areas' }, { label: text.blog, url: '/blog' }, { label: text.contact, page: { relationTo: 'pages', value: contact.id } }] } as never,
})
console.log(`✔ The sample is ready. Before you go live, replace ${text.done}.`)
process.exit(0)
