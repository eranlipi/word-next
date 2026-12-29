# create-word-next

Starts a [word-next](https://github.com/eranlipi/word-next) site: Next.js with a WordPress-style admin, a block editor and guides for Claude Code.

```bash
npm create word-next@latest my-site
cd my-site
npm run setup   # settings, database and tables
npm run dev
```

You need Node.js 22.23.5 or later. The database is one file next to the site, and Postgres is an option.

The site and its admin are in English. Add `-- --lang he` for Hebrew, right to left.

Add `-- --template services` (a local service business) or `-- --template clinic` to start from a design. An npm package, `github:user/repo` or a folder works too: [make your own](https://github.com/eranlipi/word-next/blob/master/packages/core/docs/templates.md).

Add `-- --skip-install` to create the files without installing.
