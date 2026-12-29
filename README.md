# word-next

A content system for Next.js sites built with Claude Code. Editors get a familiar, WordPress-style admin in English or Hebrew. Developers get blocks, a theme and plugins as plain code.

[עברית](README.he.md)

![The block editor](docs/images/editor-en.png)

> **Version 0.1, early.** It works end to end and has tests. The first live site moved to it in December 2026, on ordinary web hosting.
> word-next is an independent project. It is not affiliated with WordPress and contains no WordPress code. WordPress plugins and themes do not work here.

## Why

Sites built with AI tools usually keep their text inside the code, so every small change goes back to a developer. In a word-next site, all visitor-facing text comes from fields, and `npm run check` fails if it does not.

## What you get

- **A familiar admin:** side menu, post and page lists with quick edit, bulk actions and trash, media library, menus, users and settings.
- **A block editor:** the page is shown with the site's real design. Click text to edit it, drag blocks, undo, preview on a phone.
- **Drafts and versions:** save changes to a live page without publishing them, and bring back an older version.
- **Shared values:** write `{{price}}` in any text and change it once in Settings.
- **English and Hebrew:** the admin opens in the site's language, and each person can switch it. Right-to-left is built in.
- **Roles:** managers, editors who publish, and authors who only write drafts.
- **Email without a plugin:** type an address and a password, and the site finds the mail server, checks it and sends a test. Contact form messages and password resets go out by themselves. [How](packages/core/docs/email.md).
- **Plugins:** install, turn on and off, update and remove. A contact form and a WhatsApp button are included, and [anyone can make, share and sell more](packages/core/docs/plugins.md).
- **Made for Claude Code:** `CLAUDE.md`, short guides, generators and a check for hard-coded text.
- **Runs on ordinary web hosting:** no database service and no cloud account needed. The site and its content live on one server that runs Node.js. [Hostinger guide](packages/core/docs/hostinger.md).
- **One site, one install:** each site has its own code, database and users.

Built on [Next.js](https://nextjs.org) 16 and [Payload](https://payloadcms.com) 3, with SQLite by default and Postgres when you want it.

## Start a site

You need Node.js 22.23.5 or later. The database is one file next to the site, so there is nothing else to install.

```bash
npx degit eranlipi/word-next my-site
cd my-site
npm install
# The example is in Hebrew. For an English site, set lang to 'en' in site.locale.ts
npm run setup     # writes .env and creates the database
npm run seed      # optional: sample pages to replace
npm run dev
```

`create-word-next` also offers designs to start from. `services` is for a local service business and `clinic` is for a clinic or therapist. You can also [make, share and sell your own](packages/core/docs/templates.md).

Open http://localhost:3000/admin and create the first user.

## Build with Claude Code

Fill in `context.md` with the client, then ask in plain words:

> Add a price list block with a title and rows of service and price. Match the style of the cards block.

Claude Code reads `CLAUDE.md`, runs `npx wn add block price-table`, and writes the fields and the component. The block then appears in the editor.

| Command | What it does |
| --- | --- |
| `npx wn add block <name>` | A new page section. No database change |
| `npx wn add content <name>` | A new content type with its own address, such as `/projects` |
| `npx wn plugin add <package>` | Installs a plugin from npm, GitHub or a file |
| `npx wn add plugin <name>` | Starts a plugin of your own |
| `npm run check` | Finds visitor-facing text written in the code |
| `npm run backup` | Copies the database and the uploads, while the site is running |
| `npx wn server <folder>` | Packs a ready site for hosts that cannot build it, such as Hostinger |
| `npm run db:change -- <name>` | Writes a migration after a change to content types, plugins or settings |

## Guides

[Blocks](packages/core/docs/blocks.md) · [Theme](packages/core/docs/theme.md) · [Content types](packages/core/docs/content.md) · [Plugins](packages/core/docs/plugins.md) · [Database](packages/core/docs/database.md) · [Templates](packages/core/docs/templates.md) · [Production](packages/core/docs/deploy.md) · [Email](packages/core/docs/email.md) · [Hostinger](packages/core/docs/hostinger.md)

## Not included yet

- MySQL, and moving a filled site from SQLite to Postgres
- Importing an existing site, or content from WordPress
- Scheduled publishing, one site in several languages, online payments
- Two-step sign-in
- Editing by several people at once. You get a warning if someone else saved first
- An admin in more languages. Adding one means translating [one file](packages/core/src/lib/he.ts)
- An npm package for the core. For now it is copied with the site

## Tests

`npm test` runs the unit tests. The browser tests need an **empty** database and a running site:

```bash
export DATABASE_URL=file:/tmp/test.db   # or postgres://.../my_test_db
scripts/reset-test-db.sh
npm run build && npm start &
npm run test:e2e
```

`scripts/test-server.sh` packs a site with `wn server`, starts it as a web host does, and replaces it with a new version. `scripts/test-package.sh` creates an English site from the npm packages. `npx playwright test english` tests it.

## License

[MIT](LICENSE)
