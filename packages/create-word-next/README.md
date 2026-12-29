# create-word-next

Starts a [word-next](https://github.com/eranlipi/word-next) site: Next.js with a WordPress-style admin, a block editor and guides for Claude Code.

```bash
npm create word-next@latest my-site
cd my-site
npm run setup   # settings, database and tables
npm run dev
```

You need Node.js 22.23.5 or later, and Docker or your own Postgres database.

The site and its admin are in English. Add `-- --lang he` for Hebrew, right to left.

Add `-- --skip-install` to create the files without installing.
