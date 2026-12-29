# The database

`DATABASE_URL` decides which database a site uses. Nothing in the site's code changes.

| Address | Database | Good for |
| --- | --- | --- |
| `file:./data/site.db` | SQLite, one file next to the site. **The default** | Most sites: one server, no extra service, simple backups |
| `postgres://…` | Postgres | Several servers, many people editing at once, or a team that already runs it |
| `libsql://…` | Turso, hosted SQLite. Needs `DATABASE_AUTH_TOKEN` | Hosts that do not keep files. Not covered by our tests |

## SQLite: what to know

- **The host must keep the file.** Put `data/` and `media/` on a disk that survives a deploy. On hosts that delete files, such as Vercel, use Postgres or Turso.
- **A deploy must not replace `data/`.** If your host replaces the whole folder, point `DATABASE_URL` and `MEDIA_DIR` outside it: `file:/home/me/site-data/site.db`.
- **One server only.** Two servers cannot share the file, and it does not belong on a network drive.
- Payload keeps transactions off for SQLite. If the server stops in the middle of a save, part of that save may be missing.

## Backups

```bash
npm run backup                 # to backups/<date and time>/
npx wn backup /mnt/other-disk  # to somewhere else
```

It copies the database and the uploads while the site is running, and checks the copy. **Do not copy `site.db` by hand on a running site:** recent changes may still be in the file beside it.
To restore: stop the site, delete `data/site.db`, `data/site.db-wal` and `data/site.db-shm`, put the backup's `site.db` in `data/` and its `media/` in place, and start the site.

For Postgres, use `pg_dump` and copy the uploads yourself.

## Migrations

Each kind of database has its own: `migrations/sqlite` and `migrations/postgres`. `npm run db:change -- <name>` writes for the one in `DATABASE_URL`, and a site only needs to keep the one it uses.

## Starting on Postgres

Put the address in `.env` before `npm run setup`. If you already changed content types or plugins on SQLite, run `npm run db:change -- catch-up` with the new address first.
**This does not move content.** There is no tool for that yet, so choose before you fill the site.

## Another database

word-next is built on Payload, so any [Payload database adapter](https://payloadcms.com/docs/database/overview) can be connected in `cms.config.ts`:

```ts
import { someAdapter } from 'some-payload-adapter'

export default defineSite({
  // …
  database: ({ url, migrationDir }) => someAdapter({ url, migrationDir, push: false, blocksAsJSON: true }),
})
```

The names of the options depend on the adapter. Keep `blocksAsJSON` if it has it, so that a new block needs no migration. The first migration is yours to create: `npm run db:change -- initial`.
**MySQL:** Payload has no official adapter for it. Community ones exist, and we have not tested any.
