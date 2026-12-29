# Make a template

A template is a design others can start a site from: blocks, a theme and sample content. You choose its license and its price.

## From a site to a template

Build a site the usual way, with Claude Code or by hand. Then, inside the site:

```bash
npx wn template export ../word-next-template-bakery
npx wn template check ../word-next-template-bakery
```

Export copies the design only. It leaves out the database, uploads, `.env` and `context.md`. **Texts written in `scripts/seed.ts` are copied as they are**, so replace your client's name, words and photos before you share it.

## What is in it

| File | What |
| --- | --- |
| `template.json` | `name`, `description`, `languages` (such as `["en", "he"]`), and optional `author` and `demo` |
| `blocks/` | Blocks to add, or to replace by using the same name |
| `theme/` | Files that replace the same files in the plain start |
| `theme/theme.append.css` | Styles added after the plain start's `theme.css`. `theme.prepend.css` goes before it, for fonts |
| `public/` | Images and fonts |
| `scripts/seed.ts` | Sample content, in every language you list |
| `package.json` | Extra `dependencies`, such as a font. They cannot change the versions a site already has |

Nothing else is allowed. Content types, database changes, admin screens and server settings do not belong in a design, and a template that has them is refused.

## Rules that keep content safe

- A block that keeps a name from the plain start (`hero`, `cards`, `faq`…) keeps its fields too. You may add fields.
- All text comes from fields. `wn template check` finds the rest.
- Use `var(--color-primary)` and the other variables from `theme.md`, so the Appearance screen works.
- Sample content must look like sample content. No invented reviews, customers, licenses or results.
- Use only fonts and pictures whose license lets you pass them on.

## Share it

```bash
npm publish                                                        # inside the template's folder
npm create word-next@latest my-site -- --template word-next-template-bakery
```

These also work after `--template`: `github:user/repo`, a folder such as `./bakery`, and a `.tgz` file.
Publish with the keyword `word-next-template`, which `export` adds for you. People find templates by [searching npm for it](https://www.npmjs.com/search?q=keywords:word-next-template).

## Sell it

word-next is under the MIT license, so your template can have any license, and what you earn is yours. There is no store and no fee. Two ways that work today:

- **Send a file.** Run `npm pack` and deliver the `.tgz` through any shop that sells downloads. The buyer runs `--template ./bakery.tgz`.
- **Give access.** Keep it in a private GitHub repository or a private npm package, and invite each buyer.

A buyer gets the source code. Your license, not a technical lock, says on how many sites they may use it.

## Using someone else's template

A template is code. It runs on your computer when you build, and on your server afterwards. `create-word-next` does not run anything while it copies, and it refuses files that are not part of a design, but it cannot tell good code from bad. Use templates from people you trust, and read them first.
