# Running a site in production

You need Node.js 22.23.5 or later, a Postgres database and a server that keeps running. Static hosting is not enough, because the admin needs a server.

## Settings

Copy the names from `.env.example` to your host. `DATABASE_URL`, `PAYLOAD_SECRET` and `SITE_URL` are required.
`SITE_URL` must be the exact address, with `https://`. Signing in to the admin works only from that address.

## Deploy

```bash
npm ci
npm run build       # does not need the database
npm run db:migrate  # changes the live database, so take a backup first
npm start
```

The included `Dockerfile` does the same. **Open `/admin` right after the first deploy:** whoever gets there first creates the manager account.

## Uploads

Files are saved in `./media`. If your host does not keep files between deploys (most cloud services do not), set the `S3_*` values. Amazon S3, Cloudflare R2 and other compatible services work.

## More than one server

Published pages are cached on each server, and publishing clears the cache only on the server that handled the request. The others catch up within an hour.
Run one instance, or add a shared [cache handler](https://nextjs.org/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath).
The contact form's rate limit is also counted per server, and it trusts the `X-Forwarded-For` header, so run behind a proxy that sets it.

## Database changes

`npm run db:change -- <name>` compares the code with the last migration and writes a new file in `migrations/`. Read it, commit it, and run `npm run db:migrate`.

**Removing a field and adding another in the same place?** The command then stops and asks whether you renamed it, which leaves an AI agent waiting forever. Do it in two steps: remove the old field and create a migration, then add the new one and create a second.
Adding or changing blocks does not need this. Settings, content types and plugins do.

## Backups

Back up two things every day: the database (`pg_dump`) and the uploads. Restore a copy before you go live, to be sure it works.

## Updating word-next

```bash
npm install @word-next/core@latest
npm run generate
npm run db:change -- update-core   # only if the update changed the database
```

Then run all the checks. Try it on one site first. Your blocks, theme and plugins are your own files, so an update never touches them.
All `payload` and `@payloadcms/*` packages must have the same version.
