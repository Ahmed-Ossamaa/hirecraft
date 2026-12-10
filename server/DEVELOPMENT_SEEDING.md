# Database seeding

## Development setup

Start the API with `NODE_ENV=development` and `DATABASE_SYNCHRONIZE=true` (or leave `DATABASE_SYNCHRONIZE` unset). API startup creates the local schema. Then, from `server`, run:

```powershell
npm run seed:demo-data
npm run seed:admin
```

The demo seed creates fictional companies, machines, employers, candidate accounts, jobs, profiles, and skills. It reads `SEED_INITIAL_PASSWORD` and hashes that password for the seeded users. It uses the local database component settings in `.env.development`, is transactional, and is safe to rerun when the full expected seed is already present. Partial or conflicting data makes it stop without appending more records.

The optional admin seed creates the Platform Admin account using `SEED_INITIAL_ADMIN_PASSWORD`. In development, the email defaults to `admin@tech.com`; `SEED_ADMIN_EMAIL` can override it.

Admin seeding is safe to rerun when the account already exists with the expected Platform Admin details and the same password; in that case, it leaves the account unchanged. If the configured email belongs to an account with different details or a different password, the command stops without changing that account.

## One-off production seeding

Production seeding is explicit; the ordinary commands do not select production. The one-off command must have `NODE_ENV=production` and include the `--production` option. Use it only when you intentionally want to add the demo fixtures or admin account to production. These commands use the direct `DATABASE_URL`, not the API's `DATABASE_URL_POOLED`. Set credentials in the current shell for the one-off command rather than storing seed passwords in the deployment service's persistent environment.

For the demo fixtures, set `NODE_ENV=production`, `DATABASE_URL` to the direct production URL, and `SEED_INITIAL_PASSWORD`. First run a dry run, inspect the printed database identity and row counts, then run without `--dry-run` to commit:

```powershell
$env:NODE_ENV = 'production'
$env:DATABASE_URL = '<direct-production-postgresql-url>'
$env:SEED_INITIAL_PASSWORD = '<temporary-demo-account-password>'
npm run seed:demo-data -- --production --dry-run
npm run seed:demo-data -- --production
Remove-Item Env:NODE_ENV, Env:DATABASE_URL, Env:SEED_INITIAL_PASSWORD
```

The demo seed creates fake employer and candidate accounts with the same initial password, plus fictional companies and jobs. Do not run it unless those records are wanted in that database. The seed is transactional and repeatable: a complete valid dataset is left unchanged; partial or conflicting data causes it to stop.

For a production admin account, set `SEED_ADMIN_EMAIL` to the intended real admin email and `SEED_INITIAL_ADMIN_PASSWORD` to a temporary password. The email is mandatory in production; the development default is not used. Dry-run first, then commit explicitly:

```powershell
$env:NODE_ENV = 'production'
$env:DATABASE_URL = '<direct-production-postgresql-url>'
$env:SEED_ADMIN_EMAIL = '<admin-email>'
$env:SEED_INITIAL_ADMIN_PASSWORD = '<temporary-admin-password>'
npm run seed:admin -- --production --dry-run
npm run seed:admin -- --production
Remove-Item Env:NODE_ENV, Env:DATABASE_URL, Env:SEED_ADMIN_EMAIL, Env:SEED_INITIAL_ADMIN_PASSWORD
```

`--dry-run` connects to the selected database, performs and validates the inserts inside a transaction, then rolls that transaction back. It does not leave seed rows behind, but it still contacts the target database; always verify the printed target. No seed command runs automatically at API startup or deployment.
