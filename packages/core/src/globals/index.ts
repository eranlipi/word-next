import type { Field, GlobalConfig } from 'payload'
import { admins, editors, loggedIn } from '../access'
import type { PluginDefinition } from '../define'
import { refreshAfterGlobal } from '../fields'
import { pluginSettingsSlug } from '../lib/plugins'
import { getSite } from '../lib/registry'
import { all, words, type Text } from '../lib/words'

const hex = (v: unknown, { req }: { req: { i18n?: { language: string } } }) => !v || /^#[0-9a-f]{6}$/i.test(String(v)) || words(req.i18n?.language ?? 'en')('Write the color like this: #1a2b3c')
const color = (name: string, label: Text, defaultValue: string): Field => ({
  name, label, type: 'text', defaultValue, validate: hex, admin: { components: { Field: '@word-next/core/admin/ColorField#ColorField' } },
})

export const settings: GlobalConfig = {
  slug: 'settings',
  label: all('Settings'),
  access: { read: loggedIn, update: admins },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: all('General'),
          fields: [
            { name: 'siteName', label: all('Site name'), type: 'text', required: true, defaultValue: () => words(getSite().lang)('My site') },
            { name: 'tagline', label: all('Tagline'), type: 'text' },
            { name: 'homepage', label: all('Home page'), type: 'relationship', relationTo: 'pages' as never, admin: { description: all('Empty: the home page shows the latest posts') } },
            { name: 'postsPerPage', label: all('Posts per page'), type: 'number', defaultValue: 9, min: 1, max: 50 },
            { name: 'searchVisible', label: all('Let search engines show this site'), type: 'checkbox', defaultValue: true },
          ],
        },
        {
          label: all('Contact details'),
          fields: [
            { name: 'phone', label: all('Phone number'), type: 'text' },
            { name: 'email', label: all('Email'), type: 'email' },
            { name: 'address', label: all('Address'), type: 'text' },
            { name: 'social', label: all('Social networks'), type: 'array', labels: { singular: all('Network'), plural: all('Networks') }, fields: [{ name: 'label', label: all('Name'), type: 'text', required: true }, { name: 'url', label: all('Link'), type: 'text', required: true }] },
          ],
        },
        {
          label: all('Shared values'),
          description: all('Set a value once, such as a price, and write it in any text on the site like this: {{value name}}. A change here updates every page.'),
          fields: [
            {
              name: 'values', label: all('Values'), type: 'array', labels: { singular: all('Value'), plural: all('Values') },
              fields: [{ type: 'row', fields: [{ name: 'key', label: all('Name'), type: 'text', required: true }, { name: 'value', label: all('Value'), type: 'text', required: true }] }],
            },
          ],
        },
      ],
    },
  ],
}

export const appearance: GlobalConfig = {
  slug: 'appearance',
  label: all('Site design'),
  access: { read: loggedIn, update: editors },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    { name: 'logo', label: all('Logo'), type: 'upload', relationTo: 'media' as never, admin: { description: all('Empty: the site name is shown as text') } },
    {
      name: 'font', label: all('Font'), type: 'select', defaultValue: 'heebo', required: true,
      options: [{ label: 'Heebo', value: 'heebo' }, { label: 'Assistant', value: 'assistant' }, { label: 'Rubik', value: 'rubik' }, { label: all('System font'), value: 'system' }],
    },
    color('primary', all('Main color'), '#1d4ed8'),
    color('text', all('Text color'), '#1c1f26'),
    color('background', all('Background color'), '#ffffff'),
    color('surface', all('Highlighted areas'), '#f3f5f9'),
    { name: 'radius', label: all('Corners'), type: 'select', defaultValue: 'medium', required: true, options: [{ label: all('Square'), value: 'none' }, { label: all('Medium'), value: 'medium' }, { label: all('Round'), value: 'large' }] },
    { name: 'footerText', label: all('Footer text'), type: 'text' },
  ],
}

export const pluginState: GlobalConfig = {
  slug: 'module-state',
  label: all('Plugins'),
  access: { read: loggedIn, update: admins },
  admin: { hidden: true },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [{ name: 'state', type: 'json' }],
}

export const pluginSettings = (m: PluginDefinition): GlobalConfig => ({
  slug: pluginSettingsSlug(m.slug),
  label: m.label,
  // Settings may hold keys to other services, so authors and editors cannot read them.
  access: { read: admins, update: admins },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: m.settings!,
})
