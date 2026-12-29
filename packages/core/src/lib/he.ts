/**
 * The Hebrew admin. English is the source: each key is the English text itself.
 * After "|" comes a note for translators, which is not shown. {name} is replaced when the text is used.
 * To add a language, copy this file, translate the right side and add it to LANGUAGES in words.ts.
 */
export const he = {
  // Side menu, top bar and sign-in
  'Menu': 'תפריט', 'Site management': 'ניהול האתר', 'Expand menu': 'פתיחת התפריט', 'Collapse menu': 'צמצום התפריט', 'Log out': 'יציאה',
  'Dashboard': 'לוח בקרה', 'Post': 'פוסט', 'Posts': 'פוסטים', 'Page': 'עמוד', 'Pages': 'עמודים', 'All {plural}': 'כל ה{plural}', 'New {singular}': '{singular} חדש',
  'Categories': 'קטגוריות', 'Category': 'קטגוריה', 'Media': 'מדיה', 'Media file': 'קובץ מדיה', 'File': 'קובץ', 'Appearance': 'מראה', 'Site design': 'עיצוב האתר', 'Menus': 'תפריטים', 'Menu|singular': 'תפריט',
  'Plugins': 'תוספים', 'Installed plugins': 'תוספים מותקנים', 'Users': 'משתמשים', 'User': 'משתמש', 'Settings': 'הגדרות',
  'View site': 'לצפייה באתר', 'New': 'חדש', 'Hello, {name}': 'שלום, {name}', 'My profile': 'הפרופיל שלי',

  // Dashboard
  'Name your site': 'לתת שם לאתר', 'Create a home page and choose it in Settings': 'ליצור עמוד בית ולבחור אותו בהגדרות', 'Build the top menu': 'לבנות תפריט עליון',
  'First steps': 'צעדים ראשונים', 'At a glance': 'במבט מהיר', 'media files': 'קבצי מדיה', 'Quick draft': 'טיוטה מהירה', 'Recent drafts': 'הטיוטות האחרונות', '(no title)': 'ללא כותרת',
  'Recent activity': 'פעילות אחרונה', 'Nothing has been written here yet.': 'עוד לא נכתב כאן כלום.', 'What is on your mind?': 'מה בראש שלך?', 'Draft saved.': 'הטיוטה נשמרה.',

  // Shared words
  'Title': 'כותרת', 'Name': 'שם', 'Description': 'תיאור', 'Date': 'תאריך', 'URL': 'כתובת', 'Status': 'מצב', 'None': 'ללא', 'Add': 'הוספה', 'Remove': 'הסרה', 'Save': 'שמירה', 'Saved.': 'נשמר.', 'Close': 'סגירה', 'Cancel': 'ביטול', 'Search': 'חיפוש',
  'Edit': 'עריכה', 'Update': 'עדכון', 'Publish': 'פרסום', 'Preview': 'תצוגה מקדימה', 'View': 'הצגה', 'Delete': 'מחיקה', 'Delete permanently': 'מחיקה לצמיתות', 'Published': 'מפורסם', 'Draft': 'טיוטה', 'Updated': 'עודכן', 'Save draft': 'שמירת טיוטה', 'Move to draft': 'העברה לטיוטה', 'Email': 'אימייל', 'Received': 'התקבל',

  // Plugins
  '"{name}" is on.': '"{name}" פעיל.', '"{name}" is off.': '"{name}" כבוי.', 'Turn on': 'הפעלה', 'Turn off': 'כיבוי', 'Plugin': 'תוסף', 'Version {version}': 'גרסה {version}', 'No plugins are installed.': 'לא מותקנים תוספים.',
  'Turning a plugin off hides it and keeps its data.': 'כיבוי מסתיר את התוסף ושומר את הנתונים שלו.', 'Add a plugin': 'הוספת תוסף', 'Find plugins': 'חיפוש תוספים', 'By {name}': 'מאת {name}',
  'Plugins are code, so they are added in the project and go live with the next deploy. Ask your developer, or run:': 'תוספים הם קוד, ולכן מוסיפים אותם בפרויקט והם עולים לאתר בהעלאה הבאה. אפשר לבקש מהמפתח, או להריץ:',

  // Media library
  'Media library': 'ספריית מדיה', 'Upload files': 'העלאת קבצים', 'or drag them here': 'או גרירה לכאן', 'Search media': 'חיפוש במדיה', 'No files found.': 'לא נמצאו קבצים.', 'The library is empty. Upload the first file here.': 'הספרייה ריקה. מעלים כאן את הקובץ הראשון.',
  'Uploading {n} of {total}: {name}': 'מעלה {n} מתוך {total}: {name}', 'File uploaded. Add alt text so everyone knows what it shows.': 'הקובץ הועלה. כדאי להוסיף לו טקסט חלופי.', '{n} files uploaded.': '{n} קבצים הועלו.', 'Load more': 'טעינת עוד', 'File details': 'פרטי הקובץ',
  'Alt text': 'טקסט חלופי', 'Caption': 'כיתוב', 'Open file': 'הצגת הקובץ', 'Delete {name} permanently? It will also disappear from pages that use it.': 'למחוק לצמיתות את {name}? הוא ייעלם גם מעמודים שמשתמשים בו.',

  // Lists
  'All|status': 'הכול', 'Published|status, plural': 'פורסמו', 'Drafts': 'טיוטות', 'Trash': 'אשפה', 'Restore': 'שחזור', 'Move to trash': 'העברה לאשפה', 'Published|on a date': 'פורסם',
  'Delete {n} items permanently? They cannot be restored.': 'למחוק לצמיתות {n} פריטים? אי אפשר לשחזר אותם.', 'Done for {n} items.': 'הפעולה בוצעה על {n} פריטים.', 'Add {singular}': 'הוספת {singular}', 'Search {plural}': 'חיפוש {plural}', 'Bulk actions': 'פעולות מרובות', 'Apply': 'החלה', 'Select all': 'בחירת הכול', 'Select {name}': 'בחירת {name}',
  'Nothing matches your search.': 'לא נמצאו תוצאות לחיפוש.', 'The trash is empty.': 'האשפה ריקה.', 'There are no {plural} here yet.': 'עוד אין כאן {plural}.', 'Has unpublished changes': 'יש שינויים שלא פורסמו',
  'Restored.': 'הפריט שוחזר.', 'Delete "{name}" permanently? It cannot be restored.': 'למחוק לצמיתות את "{name}"? אי אפשר לשחזר.', 'Deleted permanently.': 'נמחק לצמיתות.', 'Quick edit': 'עריכה מהירה', 'Moved to trash.': 'הועבר לאשפה.',
  '1 item': 'פריט אחד', '{n} items': '{n} פריטים', 'Previous page': 'העמוד הקודם', 'Next page': 'העמוד הבא', '{n} of {total}': '{n} מתוך {total}',

  // Block editor
  'Add a title before saving.': 'חסרה כותרת.', 'Someone else saved this page after you opened it. Save anyway? Their changes stay in the version history.': 'מישהו אחר שמר את העמוד מאז שפתחת אותו. לשמור בכל זאת? השינויים שלו יישארו בהיסטוריית הגרסאות.',
  '{singular} updated on the site.': 'ה{singular} עודכן באתר.', '{singular} published.': 'ה{singular} פורסם.', 'Changes saved as a draft. The site still shows the published version.': 'השינויים נשמרו כטיוטה. באתר עדיין מוצגת הגרסה שפורסמה.',
  'Take this off the site and turn it back into a draft?': 'להוריד מהאתר ולהחזיר לטיוטה?', 'Taken off the site and saved as a draft.': 'ירד מהאתר ונשמר כטיוטה.', 'You have unsaved changes. Leave anyway?': 'יש שינויים שלא נשמרו. לצאת בכל זאת?',
  'Back to {plural}': 'חזרה ל{plural}', 'Blocks': 'בלוקים', 'Outline': 'מבנה', 'Undo': 'ביטול הפעולה האחרונה', 'Redo': 'ביצוע מחדש', 'Read only': 'לקריאה בלבד', 'Saving…': 'שומר…', 'Unsaved changes': 'יש שינויים שלא נשמרו',
  'Preview width': 'רוחב התצוגה', 'Desktop': 'מחשב', 'Tablet': 'טאבלט', 'Phone': 'נייד', 'Close message': 'סגירת ההודעה', 'Add a block': 'הוספת בלוק', 'Search blocks': 'חיפוש בלוק', 'No block matches.': 'לא נמצא בלוק כזה.', 'Page outline': 'מבנה העמוד', 'No blocks yet.': 'עוד אין בלוקים.', 'Add a title': 'הוספת כותרת', 'The page': 'העמוד', 'Block': 'בלוק', 'Older versions': 'גרסאות קודמות',
  'This block belongs to a plugin that is off, so visitors do not see it.': 'הבלוק הזה שייך לתוסף כבוי. הוא לא מוצג באתר.', 'Click a block on the page to edit it.': 'לוחצים על בלוק בעמוד כדי לערוך אותו.',
  '{label}: edited on the page itself. Click the text and start typing.': '{label}: נערך ישירות בתוך העמוד. לוחצים על הטקסט ומתחילים לכתוב.', 'The block editor does not support the field "{label}" ({type}).': 'השדה "{label}" ({type}) לא נתמך בעורך הבלוקים.',
  'Move up|row': 'למעלה', 'Move down|row': 'למטה', 'Replace': 'החלפה', 'Choose from media': 'בחירה מהמדיה', 'Choose an image': 'בחירת תמונה', 'Choose a video': 'בחירת סרטון', 'There is nothing here yet.': 'עוד אין כאן פריטים.', 'New category': 'קטגוריה חדשה', 'General': 'כללי',

  // On the page inside the editor
  'This block cannot be shown. You can keep editing the rest of the page.': 'הבלוק הזה לא מצליח להיטען. אפשר להמשיך לערוך את שאר העמוד.', 'The page is empty. Choose a block from the list, or drag one here.': 'העמוד ריק. בוחרים בלוק מהרשימה או גוררים אותו לכאן.', 'The block "{name}" is no longer part of this site.': 'הבלוק "{name}" לא קיים יותר באתר.',
  'Block actions': 'פעולות על הבלוק', 'Drag': 'גרירה', 'Move up': 'הזזה למעלה', 'Move down': 'הזזה למטה', 'Duplicate': 'שכפול', 'Click to write': 'לחיצה לכתיבה', 'Link address (leave empty to remove the link)': 'כתובת הקישור (ריק מסיר את הקישור)',
  'Bold': 'מודגש', 'Italic': 'נטוי', 'Heading': 'כותרת', 'Subheading': 'כותרת משנה', 'Bulleted list': 'רשימה', 'Numbered list': 'רשימה ממוספרת', 'Quote': 'ציטוט', 'Link': 'קישור',

  // Fields of posts, pages and media
  'Created from the title. You can change it.': 'נוצרת לבד מהכותרת. אפשר לשנות.', 'Search engines': 'קידום בגוגל', 'Title in search results': 'כותרת בתוצאות החיפוש', 'Empty: the page title': 'ריק: כותרת העמוד', 'Up to 160 characters': 'עד 160 תווים', 'Sharing image': 'תמונת שיתוף', 'Hide from search engines': 'להסתיר ממנועי חיפוש',
  'Content': 'תוכן', 'Author|of a post': 'מחבר', 'Publish date': 'תאריך פרסום', 'Excerpt': 'תקציר', 'Main image': 'תמונה ראשית', 'What the picture shows. It matters for accessibility and for search.': 'מה רואים בתמונה. חשוב לנגישות ולגוגל.',

  // Menus and users
  'Text': 'טקסט', 'Page on this site': 'עמוד באתר', 'Or another address': 'או כתובת אחרת', 'Such as {path} or https://example.com': 'למשל {path} או https://example.com', 'Open in a new tab': 'לפתוח בלשונית חדשה', 'Menu name': 'שם התפריט', 'Location': 'מיקום', 'Top of the site': 'ראש האתר', 'Bottom of the site': 'תחתית האתר', 'Items': 'פריטים', 'Item': 'פריט', 'Submenu': 'תת-תפריט',
  'Role': 'תפקיד', 'Manager': 'מנהל', 'Editor': 'עורך', 'Author': 'כותב', 'Authors save drafts. Editors publish. Managers also handle users, plugins and settings.': 'כותב שומר טיוטות. עורך מפרסם. מנהל גם מנהל משתמשים, תוספים והגדרות.',

  // Settings and design
  'Site name': 'שם האתר', 'Tagline': 'תיאור קצר', 'Home page': 'עמוד הבית', 'Empty: the home page shows the latest posts': 'ריק: עמוד הבית מציג את הפוסטים האחרונים', 'Posts per page': 'פוסטים בעמוד', 'Let search engines show this site': 'לאפשר לגוגל להציג את האתר',
  'Contact details': 'פרטי קשר', 'Phone number': 'טלפון', 'Address': 'כתובת', 'Social networks': 'רשתות חברתיות', 'Network': 'רשת', 'Networks': 'רשתות', 'Shared values': 'ערכים משותפים', 'Value': 'ערך', 'Values': 'ערכים',
  'Set a value once, such as a price, and write it in any text on the site like this: {{value name}}. A change here updates every page.': 'מגדירים ערך פעם אחת, למשל מחיר, וכותבים אותו בכל טקסט באתר כך: {{שם הערך}}. שינוי כאן מתעדכן בכל העמודים.',
  'Logo': 'לוגו', 'Empty: the site name is shown as text': 'ריק: שם האתר מוצג כטקסט', 'Font': 'גופן', 'System font': 'גופן המערכת', 'Main color': 'צבע ראשי', 'Text color': 'צבע טקסט', 'Background color': 'צבע רקע', 'Highlighted areas': 'רקע אזורים מודגשים', 'Corners': 'עיגול פינות', 'Square': 'ישר', 'Medium': 'בינוני', 'Round': 'עגול', 'Footer text': 'טקסט בתחתית האתר',

  // Site defaults, in the site's own language
  'My site': 'האתר שלי', 'Blog': 'בלוג',

  // Email
  'The password was not accepted. This provider needs an app password, not the password you sign in with.': 'הסיסמה לא התקבלה. הספק הזה דורש סיסמת אפליקציה, ולא את הסיסמה שאיתה מתחברים.',
  'Microsoft did not accept the sign-in. It blocks this way of sending unless the account\'s administrator allows it (SMTP AUTH). Another email service is usually simpler.': 'מיקרוסופט לא אישרה את החיבור. היא חוסמת שליחה כזאת, אלא אם מנהל החשבון מאשר אותה (SMTP AUTH). בדרך כלל פשוט יותר להשתמש בשירות מייל אחר.',
  'The user name or password was not accepted.': 'שם המשתמש או הסיסמה לא התקבלו.',
  'The mail server did not answer. The address or port may be wrong, or the hosting company blocks it.': 'שרת המייל לא ענה. ייתכן שהכתובת או הפורט שגויים, או שחברת האחסון חוסמת אותם.',
  'The mail server calls itself {host}. If your hosting company uses this name, write it as the server and try again.': 'שרת המייל מזדהה בשם {host}. אם זה שם של חברת האחסון שלך, צריך לכתוב אותו בשדה השרת ולנסות שוב.',
  'The mail server\'s security certificate is not valid, so the password was not sent.': 'אישור האבטחה של שרת המייל לא תקין, ולכן הסיסמה לא נשלחה.',
  'The mail server was not found. Ask whoever gave you the mailbox for its SMTP address, and write it under "Server details".': 'שרת המייל לא נמצא. צריך לבקש את כתובת ה־SMTP ממי שנתן לך את התיבה, ולכתוב אותה תחת "פרטי השרת".',
  'The saved password cannot be read on this server. Enter it again.': 'אי אפשר לקרוא את הסיסמה השמורה בשרת הזה. צריך להזין אותה שוב.',
  'This server cannot send email by itself. Connect a mailbox.': 'השרת הזה לא יכול לשלוח מיילים בעצמו. צריך לחבר תיבת מייל.',
  'The mail server refused the message: {detail}': 'שרת המייל דחה את ההודעה: {detail}',
  'Write a full email address.': 'צריך לכתוב כתובת מייל מלאה.',
  'A test email from {site}': 'מייל ניסיון מהאתר {site}',
  'If you are reading this, the site can send email.': 'אם קיבלת את ההודעה הזאת, האתר יכול לשלוח מיילים.',
  'Write only the name of the server, such as mail.example.com.': 'צריך לכתוב רק את שם השרת, למשל mail.example.com.',
  'The port can be 465, 587, 2525 or 25.': 'הפורט יכול להיות 465, 587, 2525 או 25.',
  'Enter the password of the mailbox.': 'צריך להזין את הסיסמה של תיבת המייל.',
  'Connecting and sending a test. This can take up to half a minute.': 'מתחבר ושולח מייל ניסיון. זה יכול לקחת עד חצי דקה.',
  'Saved. A test email went out to {address}. Check that it arrived, and look in the spam folder too.': 'נשמר. מייל ניסיון נשלח אל {address}. כדאי לבדוק שהגיע, גם בתיקיית הספאם.',
  'The site is not sending email yet. "Forgot password" and new messages will not reach anyone.': 'האתר עדיין לא שולח מיילים. "שכחתי סיסמה" ופניות חדשות לא יגיעו לאף אחד.',
  'The site sends email through its own server, from {address}.': 'האתר שולח מיילים דרך השרת שלו, מהכתובת {address}.',
  'The site sends email through {host}, from {address}.': 'האתר שולח מיילים דרך {host}, מהכתובת {address}.',
  'The last email was not sent ({date}). Send a test to see why.': 'המייל האחרון לא נשלח ({date}). אפשר לשלוח מייל ניסיון כדי לראות למה.',
  'The connection is set on the server, in the SMTP_ variables, so it cannot be changed here.': 'החיבור מוגדר בשרת, במשתני SMTP_, ולכן אי אפשר לשנות אותו כאן.',
  'How to send': 'איך לשלוח',
  'Through a mailbox': 'דרך תיבת מייל',
  'Recommended. Email arrives more reliably, because it comes from a real address.': 'מומלץ. המיילים מגיעים ליעד בצורה אמינה יותר, כי הם נשלחים מכתובת אמיתית.',
  'Through this server': 'דרך השרת של האתר',
  'No password needed, as in a new WordPress. These emails land in spam more often.': 'בלי סיסמה, כמו בוורדפרס חדש. מיילים כאלה מגיעים יותר לספאם.',
  'This server cannot send email by itself.': 'השרת הזה לא יכול לשלוח מיילים בעצמו.',
  'Email address': 'כתובת המייל',
  'Use an address on the site\'s own domain.': 'כדאי להשתמש בכתובת בדומיין של האתר.',
  'Password of the mailbox': 'הסיסמה של תיבת המייל',
  'Kept encrypted, and never shown again.': 'נשמרת מוצפנת, ולא תוצג שוב.',
  'Leave empty to keep the saved one.': 'ריק: הסיסמה השמורה תישאר.',
  'Gmail and Google Workspace need an app password:': 'ב־Gmail וב־Google Workspace צריך סיסמת אפליקציה:',
  'Server details': 'פרטי השרת',
  'Found by themselves for most mailboxes. Fill them in only if that did not work.': 'ברוב התיבות הפרטים נמצאים לבד. צריך למלא אותם רק אם זה לא הצליח.',
  'SMTP server': 'שרת SMTP',
  'Port': 'פורט',
  'Automatic': 'אוטומטי',
  'User name': 'שם משתמש',
  'Empty: the email address': 'ריק: כתובת המייל',
  'Name of the sender': 'שם השולח',
  'Empty: the name of the site': 'ריק: שם האתר',
  'Send new messages from the site to': 'לאן לשלוח פניות חדשות מהאתר',
  'Sending…': 'שולח…',
  'Save and send a test': 'שמירה ושליחת מייל ניסיון',
  'The test goes to {address}. Nothing is saved if it fails.': 'מייל הניסיון נשלח אל {address}. אם הוא נכשל, שום דבר לא נשמר.',

  // Errors
  'No connection to the server. Your changes were not saved.': 'אין חיבור לשרת. השינויים לא נשמרו.', 'You do not have permission to do this.': 'אין לך הרשאה לפעולה הזאת.', 'That did not work ({status}).': 'הפעולה נכשלה ({status}).',
  'Only an editor or a manager can publish. You can save a draft.': 'רק עורך או מנהל יכולים לפרסם. אפשר לשמור כטיוטה.', 'The password must have at least 10 characters.': 'הסיסמה צריכה להיות באורך 10 תווים לפחות.', 'Open the setup link you received to create the first manager.': 'כדי ליצור את המנהל הראשון צריך לפתוח את קישור ההקמה שקיבלת.', 'This site is waiting for its manager': 'האתר מחכה למנהל שלו', 'The first manager is created only from the setup link. Whoever set up the server has it.': 'את המנהל הראשון יוצרים רק דרך קישור ההקמה. הקישור נמצא אצל מי שהקים את השרת.', 'Already have a user? Sign in': 'כבר יש לך משתמש? להתחברות', 'You cannot delete the last manager.': 'אי אפשר למחוק את המנהל האחרון.', 'Write the color like this: #1a2b3c': 'צבע בפורמט ‎#1a2b3c', 'Sign in to the admin to see drafts': 'צריך להתחבר לממשק הניהול כדי לראות טיוטות',
} as const satisfies Record<string, string>
