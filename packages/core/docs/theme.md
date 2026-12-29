# Theme

`theme/` is the site's design. Change it freely.

| File | What |
| --- | --- |
| `tokens.css` | Spacing, widths and derived colors |
| `theme.css` | Base styles and shared classes |
| `parts/` | Header, footer, menu, cards |
| `templates/` | `Page`, `Post`, `Archive`, `NotFound` |
| `strings.ts` | Fixed interface words |

## Colors and font

The site manager sets these in Appearance, and they arrive as CSS variables:

`--color-primary`, `--color-on-primary`, `--color-text`, `--color-background`, `--color-surface`, `--font-base`, `--radius`

`tokens.css` adds `--color-line`, `--color-muted`, `--color-link`, `--width`, `--width-text` and `--space-section`.
Use variables instead of fixed colors, or the Appearance screen stops working for that part.

## Shared classes

`.wrap` (full width), `.narrow` (text width), `.section` (vertical space), `.surface` (tinted background), `.lead`, `.button`, `.cards` + `.card`, `.meta`, `.prose`.

## Right to left

Use logical properties: `margin-inline-start`, `inset-inline-end`, `text-align: start`. Avoid `left` and `right`.
The language and time zone are set in `site.locale.ts`, and the direction follows the language. `strings.ts` holds the theme's fixed words in English and Hebrew.

## Which template is used

| Address | Template |
| --- | --- |
| `/` | `Page` with the home page from Settings, or `Archive` with the latest posts |
| `/about` | `Page` |
| `/blog`, `/blog/page/2`, `/blog/category/x`, `/projects` | `Archive` |
| `/blog/my-post`, `/projects/x` | `Post` |

A plugin may bring its own pages for its content type, such as `/events`.

## Data in header, footer and templates

These are server components, so they can read directly:

```tsx
import { getContext, getMenu, listDocs } from '@word-next/core/site'

const { settings, appearance } = await getContext()
const links = await getMenu('header')
```

`listDocs` and `getMenu` return published content only.
