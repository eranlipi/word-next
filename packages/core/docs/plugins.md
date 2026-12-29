# Plugins

A plugin adds a feature the site manager can switch on and off at `/admin/plugins`. Switching it off hides it and keeps its data.
As in WordPress, a plugin is a folder of code inside the site: `plugins/<name>`.

## Install, update, remove

```bash
npx wn plugin add word-next-plugin-events   # or github:user/repo, ./folder, ./file.tgz
npm run db:migrate
```

`add` copies the code, tells you what it reaches for (addresses, environment variables and so on), installs its packages and writes the migration. Then turn it on at `/admin/plugins`, commit and deploy.

| Command | What it does |
| --- | --- |
| `npx wn plugin list` | Installed plugins, versions and where they came from |
| `npx wn plugin update <name>` | Brings the newest version. Stops if you changed the plugin's files |
| `npx wn plugin remove <name>` | Deletes the code. The data stays until you write and run a migration |

**There is no install button in the admin, on purpose.** A plugin is code with full access to the site's data. It goes through Git and a deploy, so nobody who gets into the admin can add code to a live site.
Before you install one, read its code or ask Claude Code to review it. The list of what it uses comes from reading the code, and a plugin that wants to hide something can.

## Make one

```bash
npx wn add plugin reviews
```

```ts
import { definePlugin } from '@word-next/core'

export default definePlugin({
  slug: 'reviews',          // the same as the folder
  label: 'Reviews',
  description: 'What the plugin does, in one sentence.',
  version: '0.1.0',
  author: 'Your name',
  settings: [{ name: 'key', label: 'Key', type: 'text' }],
})
```

Everything below is optional. `packages/plugin-events` in the word-next repository uses most of it.

| You want | Use |
| --- | --- |
| A settings screen | `settings`. Only managers can read it, so keys to other services may go there |
| Things with pages of their own, such as events | `content`, with the same options as [content types](content.md) |
| Data without pages, such as orders or messages | `collections`, which are Payload collections |
| Links in the side menu | `nav`. Content types get theirs by themselves |
| To react to something | `on` |
| An address other services can call | `endpoints`, at `/api/plugins/<slug>/…` |
| Page sections | `blocks/<name>/`, like any [block](blocks.md). They belong to the plugin by themselves |
| Its own design for its pages | `pages/<type>.item.tsx` and `pages/<type>.archive.tsx` |
| Something at the end of every page | `site.tsx`, a server component |

After a change to `settings`, `content` or `collections`, run `npm run db:change -- <name>` and `npm run db:migrate`.

### Events

`content.published`, `content.unpublished`, `content.deleted`, `form.submitted`, `user.created`.

```ts
on: {
  'form.submitted': async ({ doc, req }) => { /* send it to a CRM */ },
},
```

They run only while the plugin is on. An error is logged and does not stop what the person was doing.

### Email

`sendMail(req.payload, { subject, text })` from `@word-next/core/mail` sends through whatever the manager set up. [Details](email.md#for-developers).

### On the site

- `await getPluginSettings('reviews')` from `@word-next/core/site` gives the settings, or `null` when the plugin is off. Use it on the server only, and never pass a key to a browser component.
- `pages/<type>.item.tsx` gets `doc` and `children`, which are the blocks from the editor. `<type>.archive.tsx` gets `archive`.
- Use the theme's variables and classes (`theme.md`), so the plugin looks right in every design. A site can replace your block by adding a block with the same name.
- If your block or `site.tsx` fails on the server, the rest of the page still shows.

### Rules

- **Check who is calling.** `endpoints` are open to the world. For payments and webhooks, verify the sender's signature before you believe anything.
- A collection visitors write to needs length limits, a hidden field for bots and a rate limit. See `plugins/forms`.
- `access` decides who can read and write each collection. Import `loggedIn`, `editors`, `admins` or `anyone` from `@word-next/core`.
- Text visitors see comes from fields, or from a file of words in each language, chosen with `lang` from `@/site.locale`.
- From the site itself, a plugin may import only `@/site.locale`. Everything else comes from `@word-next/core` or your own files.

## Share it

```bash
npx wn plugin export reviews ../word-next-plugin-reviews
npx wn plugin check ../word-next-plugin-reviews
cd ../word-next-plugin-reviews && npm publish
```

The keyword `word-next-plugin`, which `export` adds, is how people [find plugins on npm](https://www.npmjs.com/search?q=keywords:word-next-plugin).
**Think before you rename or remove a field in a later version:** people who update have content in it.

## Sell it

word-next is under the MIT license, so your plugin can have any license, and what you earn is yours. There is no store and no fee. What works today:

- **Sell the file.** `npm pack` makes a `.tgz`; the buyer runs `wn plugin add ./reviews.tgz`, and later `wn plugin update reviews ./reviews-new.tgz`.
- **Sell access.** Keep it in a private GitHub repository or a private npm package and invite each buyer. Updates then work with one command, so this suits a yearly price.
- **Sell the service behind it.** Give the plugin away and charge for the account it connects to. This is the only one a copy of the code cannot get around.
- **Sell the work.** Installing, adapting and supporting.
