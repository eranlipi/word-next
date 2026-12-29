# Working on this site

A word-next site: Next.js 16 and Payload 3, with a WordPress-style admin at `/admin`.
Read `context.md` before design or copy work. If something about the business is missing there, ask. Do not invent it.

## The one rule

**Text and images that visitors see come from fields, never from code.** Someone who is not a developer has to be able to edit them.
Fixed interface words ("menu", "send") go in `theme/strings.ts`. `npm run check` fails on anything else.

## Where things go

| Folder | What | Guide |
| --- | --- | --- |
| `blocks/<name>/` | Page sections: `fields.ts` + `index.tsx`, optional `data.ts` | `node_modules/@word-next/core/docs/blocks.md` |
| `theme/` | Design: tokens, header, footer, page templates | `node_modules/@word-next/core/docs/theme.md` |
| `content/<name>.ts` | Extra content types, such as projects | `node_modules/@word-next/core/docs/content.md` |
| `plugins/<name>/` | Features that can be switched on and off | `node_modules/@word-next/core/docs/plugins.md` |
| `migrations/` | Database changes, a folder for each kind of database. Generated, never edited by hand | `node_modules/@word-next/core/docs/database.md` |

Start new pieces with the generator: `npx wn add block|content|plugin <name>`.

The site's language is in `site.locale.ts`. Write labels, sample text and `theme/strings.ts` in that language.

## Do not

- Do not edit `@word-next/core` inside `node_modules`. It is shared by all sites and an update overwrites it. Change it in the word-next repository.
- Do not edit plugins listed in `plugins/installed.json` unless asked: an update replaces them. Their code comes from other people, so review it before the first use.
- Do not edit `*registry*` files, `payload-types.ts` or `importMap.js`. `npm run generate` writes them.
- Do not delete, move or commit `data/` and `media/`: they are the site's content.
- Do not run migrations or scripts against the live database, and do not put secrets in the code.
- Do not rename or remove a field that has content without a plan for that content. Ask first.
- Do not use `dangerouslySetInnerHTML`. Rich text goes through `<RichText>`, links through `safeHref()`.

## Before you say it is done

```bash
npm run check && npm run typecheck && npm test && npm run build
```

Then open the block in the editor at `/admin`: click its text, change it, save, and look at the page on a phone width too.
