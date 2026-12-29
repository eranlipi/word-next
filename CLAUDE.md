# Working on this site

A word-next site: Next.js 16 and Payload 3, with a WordPress-style admin at `/admin`.
Read `context.md` before design or copy work. If something about the business is missing there, ask. Do not invent it.

## The one rule

**Text and images that visitors see come from fields, never from code.** Someone who is not a developer has to be able to edit them.
Fixed interface words ("menu", "send") go in `theme/strings.ts`. `npm run check` fails on anything else.

## Where things go

| Folder | What | Guide |
| --- | --- | --- |
| `blocks/<name>/` | Page sections: `fields.ts` + `index.tsx`, optional `data.ts` | `packages/core/docs/blocks.md` |
| `theme/` | Design: tokens, header, footer, page templates | `packages/core/docs/theme.md` |
| `content/<name>.ts` | Extra content types, such as projects | `packages/core/docs/content.md` |
| `modules/<name>/` | Features that can be switched on and off | `packages/core/docs/modules.md` |
| `migrations/` | Database changes. Generated, never edited by hand | `packages/core/docs/deploy.md` |

Start new pieces with the generator: `npx wn add block|content|module <name>`.

## Do not

- Do not edit `packages/core`. It is shared by all sites; change it in the word-next repository.
- Do not edit `*registry*` files, `payload-types.ts` or `importMap.js`. `npm run generate` writes them.
- Do not run migrations or scripts against the live database, and do not put secrets in the code.
- Do not rename or remove a field that has content without a plan for that content. Ask first.
- Do not use `dangerouslySetInnerHTML`. Rich text goes through `<RichText>`, links through `safeHref()`.

## Before you say it is done

```bash
npm run check && npm run typecheck && npm test && npm run build
```

Then open the block in the editor at `/admin`: click its text, change it, save, and look at the page on a phone width too.
