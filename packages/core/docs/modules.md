# Modules

A module adds a feature that the site manager can switch on and off at `/admin/modules`. Switching it off keeps its data.

```bash
npx wn add module reviews
```

```ts
import { defineModule } from '@word-next/core'

export default defineModule({
  slug: 'reviews',
  label: 'Reviews',
  description: 'What the module does, in one sentence.',
  version: '0.1.0',
  defaultEnabled: false,
  collections: [],                                   // Payload collections of its own
  settings: [{ name: 'key', label: 'Key', type: 'text' }], // becomes a settings screen
  nav: [{ label: 'Reviews', href: '/collections/reviews' }], // links in the side menu
  on: {
    'content.published': async ({ collection, doc, req }) => {},
  },
})
```

If it has `collections` or `settings`, run `npm run db:change -- add-reviews` and `npm run db:migrate`.

## Events

`content.published`, `content.unpublished`, `content.deleted`, `user.created`.
They run only while the module is on. An error in a handler is logged and does not stop the save.

## On the public site

- **A block:** a normal block with `module: 'reviews'` in its `fields.ts`. It disappears from the editor and the site when the module is off.
- **At the end of every page:** `modules/reviews/site.tsx`, a server component. Read settings with `getModuleSettings('reviews')`; it returns `null` when the module is off, so return `null` too.

## Collections

`access` decides who can do what, and it is checked on every request. Import `loggedIn`, `editors`, `admins` or `anyone` from `@word-next/core`.
A collection that visitors write to needs its own protection: length limits, a hidden field for bots and a rate limit. See `modules/forms`.

**Unlike WordPress, there is no "install" button.** A new module is code: it goes through Git and a deploy, so nobody can add code to a live site from the admin.
