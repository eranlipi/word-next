# Running a site in production

You need Node.js 22.23.5 or later, on a server that keeps running and keeps its files. Hosting that runs only PHP or static files is not enough, because the admin needs Node.js.
The database is a file next to the site, so there is nothing else to install. For Postgres and others, see [The database](database.md).

## Settings

Copy the names from `.env.example` to your host. `PAYLOAD_SECRET` and `SITE_URL` are required. `DATABASE_URL` is `file:./data/site.db` when it is left out.
`SITE_URL` must be the exact address, with `https://`. Signing in to the admin works only from that address.

## Deploy

```bash
npm ci
npm run build       # does not need the database
npm run backup      # from the second deploy on
npm run db:migrate  # changes the live database
npm start
```

The included `Dockerfile` does the same, without the backup. Mount volumes on `/app/data` and `/app/media`, or the content is lost with the container. 

**Protect the first sign-up.** Whoever opens `/admin` first creates the manager account. Set `SETUP_CODE` to a long random text before the first deploy, and open `https://your-site/admin?setup=<the code>`. Nobody can register without that link, and anyone who tries sees an explanation instead of the form.

## Hosts that cannot build the site

Some web hosts run Node.js but are too old to build Next.js. Hostinger is one, and has [its own guide](hostinger.md). Build on your computer or in GitHub Actions, and send the result:

```bash
npx wn server ../my-site-server                  # a folder that is ready to run
npx wn server ../my-site-server --with-content   # the first time: with this site's pages and uploads
```

Push the folder to a branch of its own and let the host deploy that branch: `npm install`, then `start.js`. Three things to get right:

- **Keep the content outside the folder.** Each deploy replaces it. Set `DATABASE_URL=file:/home/me/site-data/site.db` and `MEDIA_DIR=/home/me/site-data/media`.
- **The first content is copied once**, only when there is no database yet. Users and messages from visitors are never packed. Drafts and earlier versions are, so keep the branch private.
- **Tables are updated when the site starts**, because there is no step to run `db:migrate`. This is how every site with a database file works in production. With Postgres it needs `MIGRATE_ON_START=true`. Take a backup before you deploy a version that changes them.

For a trial copy, `SITE_HIDDEN=true` keeps the site out of search engines.

## Email

Set it at Settings › Email in the admin, or with the `SMTP_*` variables. [The guide](email.md).

## Uploads

Files are saved in `./media`. If your host does not keep files between deploys (most cloud services do not), set the `S3_*` values. Amazon S3, Cloudflare R2 and other compatible services work.

## More than one server

Published pages are cached on each server, and publishing clears the cache only on the server that handled the request. The others catch up within an hour.
The default database is a file, so it needs one instance. With Postgres you can run more: add a shared [cache handler](https://nextjs.org/docs/app/api-reference/config/next-config-js/incrementalCacheHandlerPath).
The contact form's rate limit is also counted per server, and it trusts the `X-Forwarded-For` header, so run behind a proxy that sets it.

## Database changes

`npm run db:change -- <name>` compares the code with the last migration and writes a new file in `migrations/`, in the folder of the database in use. Read it, commit it, and run `npm run db:migrate`.

**Removing a field and adding another in the same place?** The command then stops and asks whether you renamed it, which leaves an AI agent waiting forever. Do it in two steps: remove the old field and create a migration, then add the new one and create a second.
Adding or changing blocks does not need this. Settings, content types and plugins do.

## Backups

Run `npm run backup` every day and keep the copies on another computer. It covers the database file and the uploads. Restore a copy before you go live, to be sure it works: [how](database.md#backups).

## Updating word-next

```bash
npm install @word-next/core@latest
npm run generate
npm run db:change -- update-core   # only if the update changed the database
```

Then run all the checks. Try it on one site first. Your blocks, theme and plugins are your own files, so an update never touches them.
All `payload` and `@payloadcms/*` packages must have the same version.
