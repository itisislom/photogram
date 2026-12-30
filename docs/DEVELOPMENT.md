# Development

[Back to README](../README.md)

## Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [npm](https://www.npmjs.com/)
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

## Install Dependencies
```bash
git clone https://github.com/itisislom/photogram.git
cd photogram
npm install
```

## Configure Environment & Bindings
Copy `wrangler.toml.example` to `wrangler.toml` and configure your Cloudflare R2 bucket, service binding to `photogram-realtime`, and secrets (`DATABASE_URL` for Neon PostgreSQL, `PASSWORD_PEPPER` for `v2` password hashing, VAPID keys for Web Push, `KLIPY_API` for GIF search/trending, `TELEGRAM_BOT_TOKEN` & `TELEGRAM_BOT_USERNAME` for Telegram Login, optional `ALERT_TELEGRAM_CHAT_ID` for error alerts from the same bot, optional `IOS_EMOJI=on` to enable iOS-style emoji images; native system emoji are used by default) in `.dev.vars` locally or in Cloudflare Pages project settings.

## Build, Test & Run Locally
Build the client E2EE bundle + Pages worker and run the automated E2EE & security test suite:
```bash
npm run build:pages
npm test
```
GitHub Actions (`.github/workflows/ci.yml`) runs the type check, the build and all tests on Linux with Node.js 24 and 26 for every push to `main` and every pull request. Packages are installed with `npm ci`, exactly as recorded in `package-lock.json`. It uses no secrets and does not deploy.

Start the realtime Durable Objects worker and the main Pages dev server in separate terminals:
```bash
npm run dev:realtime
npm run dev
```
Open `http://127.0.0.1:8787` in your browser.

`npm run dev` works with the database from `DATABASE_URL`. Use a separate database for development, not the live one.

## Production Deployment
Apply any pending SQL migrations in `src/db/migrations/` to Neon PostgreSQL, then deploy:
```bash
npm run deploy:realtime
npm run deploy:pages
```

## Errors & Backups
Server failures and uncaught browser errors are grouped in the `error_events` table for 30 days. Quoted text, links, emails, long codes and usernames in addresses are cut out before storing. `npm run errors` lists them.

```bash
npm run backup:key                 # once: adds BACKUP_KEY to .dev.vars
npm run backup                     # encrypted snapshot of the database in ~/Photogram-backups
npm run backup:check -- <file>     # verify a file
npm run backup:restore -- <file>   # into the empty database in RESTORE_DATABASE_URL
```
Keep `BACKUP_KEY` and `PASSWORD_PEPPER` in a password manager: without the first a backup cannot be opened, without the second nobody can sign in with a password after a restore. Media files in R2 are not part of the backup.
