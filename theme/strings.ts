import { lang } from '../site.locale'

const en = {
  skip: 'Skip to content', menu: 'Menu', mainMenu: 'Main menu', footerMenu: 'Footer menu', openIn: 'Opens in a new tab',
  notFoundTitle: 'Page not found', notFoundText: 'The address may have changed, or the page was removed.', home: 'Go to the home page',
  empty: 'There is nothing here yet.', newer: 'Newer', older: 'Older', pages: 'Pages', page: 'Page', of: 'of',
  preview: 'Preview. Visitors do not see these changes yet.', exitPreview: 'Leave preview',
  form: { name: 'Name', email: 'Email', phone: 'Phone', message: 'Message', send: 'Send', sending: 'Sending…', ok: 'Your message was sent. We will get back to you soon.', error: 'Your message was not sent. Please try again in a moment.', trap: 'Leave empty' },
  whatsapp: 'Send a WhatsApp message', call: 'Call',
}

const he: typeof en = {
  skip: 'דילוג לתוכן', menu: 'תפריט', mainMenu: 'תפריט ראשי', footerMenu: 'תפריט תחתון', openIn: 'נפתח בלשונית חדשה',
  notFoundTitle: 'העמוד לא נמצא', notFoundText: 'ייתכן שהכתובת השתנתה או שהעמוד הוסר.', home: 'לעמוד הבית',
  empty: 'עוד אין כאן תוכן.', newer: 'חדשים יותר', older: 'ישנים יותר', pages: 'מעבר בין עמודים', page: 'עמוד', of: 'מתוך',
  preview: 'תצוגה מקדימה. המבקרים עדיין לא רואים את השינויים האלה.', exitPreview: 'יציאה מהתצוגה המקדימה',
  form: { name: 'שם', email: 'אימייל', phone: 'טלפון', message: 'הודעה', send: 'שליחה', sending: 'שולח…', ok: 'ההודעה נשלחה. נחזור אליך בהקדם.', error: 'השליחה נכשלה. אפשר לנסות שוב בעוד רגע.', trap: 'להשאיר ריק' },
  whatsapp: 'שליחת הודעה בוואטסאפ', call: 'חיוג',
}

/** Fixed words of the theme, in the site's language. Content belongs in the admin; only interface labels live here. */
export const strings = { en, he }[lang]
