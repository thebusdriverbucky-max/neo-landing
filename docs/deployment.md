# Deployment

The [deployment guide](https://www.ownyourwebsite.app/docs/deploy?project=landing)
leads you through hosting step by step. The
[list of settings](https://www.ownyourwebsite.app/docs/env?project=landing) says where
to get each one, and the
[environment builder](https://www.ownyourwebsite.app/env-builder?project=landing)
puts them together. This page explains how the site behaves during and after a
deploy.

## First launch

1. Set `ADMIN_PASSWORD` to a long password of your own and `JWT_SECRET` to a
   random value.
2. Deploy the site and open `/admin`.
3. Sign in with the password and replace the sample texts, photos and legal
   pages.

There are no user accounts: whoever knows `ADMIN_PASSWORD` can edit the site.

## Database

For a new deployment, configure `DATABASE_URL` as the pooled runtime connection
and `DIRECT_URL` as the direct/unpooled connection to the same database, branch,
and schema. `DIRECT_URL` does not point to a second database.

The production `build` command generates Prisma Client, applies the committed
migrations with `prisma migrate deploy`, safely creates the singleton CMS record
when it is missing, and then builds the app. There is no separate manual
production seed step. Repeat deployments do not overwrite content edited by the
owner. The bootstrap can also be run with `npm run db:bootstrap` (or
`npm run db:seed`).

The included business details and legal text are placeholders. Replace and
review them before accepting real booking requests.

The committed baseline migration is for clean databases. If an older deployment
already created its tables with `prisma db push`, do not run the baseline against
that database as if it were empty. Back it up and use a maintainer-reviewed
Prisma baselining procedure after verifying the existing schema.

Use separate Preview and Production databases. Never point Preview at the
Production database, because each deployment applies migrations to the database
configured for that environment.

## License key

Your `LICENSE_KEY` arrives by email right after the purchase. Paste it into your
environment variables; the license needs no other setting.

The site checks the key with our license server about once an hour. If the
server cannot be reached, the site keeps working. Without a valid key visitors
see the page "License Inactive" instead of the site.

A license covers one domain: the first real one the site runs on, taken from
`NEXT_PUBLIC_APP_URL`. Test addresses such as `localhost`, `*.vercel.app`
and `*.netlify.app` do not count. Write to support@ownyourwebsite.app to move the
license to another domain.

## Hosting plans

Vercel Hobby is suitable for personal, non-commercial demos and previews. Use a
commercially permitted Vercel plan or another suitable host for a production
business site; domain, database, email, storage, and other providers may have
separate costs.

## Supported versions

Use Node.js 22 (the exact tested release is recorded in `.nvmrc`) and npm 10.
Install the committed dependency graph with `npm ci`; keep `package-lock.json`
with the purchased source. The included Template CI workflow installs from the
lockfile, runs tests, TypeScript, and lint, rehearses the production database
build contract on PostgreSQL 16, repeats the safe bootstrap, and rejects
migration/schema drift.

## Run it on your computer

You need Node.js 22, a PostgreSQL database for development and a license key.

```sh
cp .env.example .env          # fill in the values, see the comments inside
npm ci                        # after .env: Prisma looks for the file here
npx prisma migrate deploy     # creates the tables
npm run db:bootstrap          # adds the sample content
npm run dev                   # http://localhost:3000
```

In `.env`, set `NEXT_PUBLIC_APP_URL=http://localhost:3000` and delete the example
values of services you don't use, such as `your-cloud-name` and `re_...`.

## Project structure

- `app/` - Next.js routes and API
- `components/sections/` - Landing page sections
- `components/ui/` - Shared UI components
- `lib/` - Utilities and configurations (Prisma, Cloudinary, License)
- `prisma/` - DB schema and seeding scripts
