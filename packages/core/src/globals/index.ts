import type { Field, GlobalConfig } from 'payload'
import { admins, editors, loggedIn } from '../access'
import type { ModuleDefinition } from '../define'
import { refreshAfterGlobal } from '../fields'
import { moduleSettingsSlug } from '../lib/modules'

const hex = (v: unknown) => !v || /^#[0-9a-f]{6}$/i.test(String(v)) || 'צבע בפורמט ‎#1a2b3c'
const color = (name: string, label: string, defaultValue: string): Field => ({
  name, label, type: 'text', defaultValue, validate: hex, admin: { components: { Field: '@word-next/core/admin/ColorField#ColorField' } },
})

export const settings: GlobalConfig = {
  slug: 'settings',
  label: 'הגדרות',
  access: { read: loggedIn, update: admins },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'כללי',
          fields: [
            { name: 'siteName', label: 'שם האתר', type: 'text', required: true, defaultValue: 'האתר שלי' },
            { name: 'tagline', label: 'תיאור קצר', type: 'text' },
            { name: 'homepage', label: 'עמוד הבית', type: 'relationship', relationTo: 'pages' as never, admin: { description: 'ריק: עמוד הבית מציג את הפוסטים האחרונים' } },
            { name: 'postsPerPage', label: 'פוסטים בעמוד', type: 'number', defaultValue: 9, min: 1, max: 50 },
            { name: 'searchVisible', label: 'לאפשר לגוגל להציג את האתר', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          label: 'פרטי קשר',
          fields: [
            { name: 'phone', label: 'טלפון', type: 'text' },
            { name: 'email', label: 'אימייל', type: 'email' },
            { name: 'address', label: 'כתובת', type: 'text' },
            { name: 'social', label: 'רשתות חברתיות', type: 'array', labels: { singular: 'רשת', plural: 'רשתות' }, fields: [{ name: 'label', label: 'שם', type: 'text', required: true }, { name: 'url', label: 'קישור', type: 'text', required: true }] },
          ],
        },
        {
          label: 'ערכים משותפים',
          description: 'מגדירים ערך פעם אחת, למשל מחיר, וכותבים אותו בכל טקסט באתר כך: {{שם הערך}}. שינוי כאן מתעדכן בכל העמודים.',
          fields: [
            {
              name: 'values', label: 'ערכים', type: 'array', labels: { singular: 'ערך', plural: 'ערכים' },
              fields: [{ type: 'row', fields: [{ name: 'key', label: 'שם', type: 'text', required: true }, { name: 'value', label: 'ערך', type: 'text', required: true }] }],
            },
          ],
        },
      ],
    },
  ],
}

export const appearance: GlobalConfig = {
  slug: 'appearance',
  label: 'עיצוב האתר',
  access: { read: loggedIn, update: editors },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    { name: 'logo', label: 'לוגו', type: 'upload', relationTo: 'media' as never, admin: { description: 'ריק: שם האתר מוצג כטקסט' } },
    {
      name: 'font', label: 'גופן', type: 'select', defaultValue: 'heebo', required: true,
      options: [{ label: 'Heebo', value: 'heebo' }, { label: 'Assistant', value: 'assistant' }, { label: 'Rubik', value: 'rubik' }, { label: 'גופן המערכת', value: 'system' }],
    },
    color('primary', 'צבע ראשי', '#1d4ed8'),
    color('text', 'צבע טקסט', '#1c1f26'),
    color('background', 'צבע רקע', '#ffffff'),
    color('surface', 'רקע אזורים מודגשים', '#f3f5f9'),
    { name: 'radius', label: 'עיגול פינות', type: 'select', defaultValue: 'medium', required: true, options: [{ label: 'ישר', value: 'none' }, { label: 'בינוני', value: 'medium' }, { label: 'עגול', value: 'large' }] },
    { name: 'footerText', label: 'טקסט בתחתית האתר', type: 'text' },
  ],
}

export const moduleState: GlobalConfig = {
  slug: 'module-state',
  label: 'מודולים',
  access: { read: loggedIn, update: admins },
  admin: { hidden: true },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [{ name: 'state', type: 'json' }],
}

export const moduleSettings = (m: ModuleDefinition): GlobalConfig => ({
  slug: moduleSettingsSlug(m.slug),
  label: m.label,
  access: { read: loggedIn, update: admins },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: m.settings!,
})
