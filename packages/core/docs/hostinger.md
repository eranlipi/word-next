# A site on Hostinger

These steps moved a real site to word-next. They need a Hostinger plan with Node.js websites, and a **private** GitHub repository for the site.
Hostinger's servers cannot build Next.js, so you build on your computer and Hostinger only runs the result.

## 1. Pack the site

```bash
npx wn server ../my-site-server --with-content
cd ../my-site-server
git init -b deploy && git add -A && git commit -m "Server build"
git push https://github.com/me/my-site.git deploy
```

`--with-content` takes this computer's pages and uploads, without users and without messages from visitors.

## 2. Create a trial site

Create a Node.js website on a free `hostingersite.com` address. In its settings, give Hostinger access to this one repository on GitHub, and set:

| Setting | Value |
| --- | --- |
| Branch | `deploy` |
| Framework | Other |
| Node.js | 22 |
| Build command | none |
| Output directory | `./` |
| Entry file | `start.js` |

Then add the environment variables **before the first deploy**. `u123` is your account's user name:

```bash
NODE_ENV=production
PAYLOAD_SECRET=...       # openssl rand -hex 32
SETUP_CODE=...           # openssl rand -hex 12
SITE_URL=https://my-trial.hostingersite.com
SITE_HIDDEN=true         # keeps the trial out of search engines
DATABASE_URL=file:/home/u123/site-data/my-site-trial/site.db
MEDIA_DIR=/home/u123/site-data/my-site-trial/media
```

**The content must be outside `domains/`.** Every deploy makes a new folder for the code, and content inside it is left behind.
Hostinger's own variables screen replaces the whole list each time, so keep a copy of the values in your password manager.

## 3. Check the trial

- Open `https://my-trial.hostingersite.com/admin?setup=<SETUP_CODE>` and create the manager.
- Change a sentence, publish, and look at the page in a private window.
- At Settings › Email, connect the client's mailbox and send a test. Hostinger's own mailboxes are found by themselves.
- Deploy again, and check that the change is still there.
- Open an image, a video and a page that does not exist.

## 4. Switch the real domain

Decide first how you go back. Write down the old site's repository, branch, entry file and environment variables, and copy its `.env` on the server: replacing the variables deletes them.

1. Take a backup and copy the content to the live folder, so that the trial never writes to the live site. Do this while nobody is editing:

   ```bash
   cp -a ~/site-data/my-site-trial ~/site-data/my-site
   ```

2. On the real domain's website, set the same variables, with `SITE_URL` as the real address, the paths of `my-site`, and **without `SITE_HIDDEN`**.
3. Deploy the same repository and branch there. The domain, SSL and email stay as they were.
4. Check every page, `/robots.txt`, `/sitemap.xml`, and that the page source has no `noindex` and no trial address.

To go back, deploy the old repository on the same website with its old settings.

## 5. New versions

Pack again without `--with-content`, and push to the `deploy` branch. Every website connected to that branch gets the new version, the trial too. For a trial that goes first, give it a branch of its own.
Tables are updated when the site starts. Take a backup before a version that changes them.

## If something is wrong

| What you see | Why |
| --- | --- |
| 503 right after a deploy | The site did not start. Read the runtime log in hPanel. Check that the entry file is `start.js` |
| `ERR_REQUIRE_ASYNC_MODULE` in the log | The folder was packed with an old version of word-next. Update and pack again |
| Signing in does not work | `SITE_URL` is not the exact address in the browser |
| The content went back to the start | `DATABASE_URL` points inside the code folder |
| "Forgot password" sends nothing | Open Settings › Email and send a test. [More](email.md) |

Hostinger backs up the account, but keep copies elsewhere too: `site.db` together with `media`. While the site is running, copy the database with `npm run backup` or SQLite's own backup, because a plain copy can miss the last changes.
