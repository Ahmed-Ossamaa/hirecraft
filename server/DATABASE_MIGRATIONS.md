# Database migrations

Local development uses TypeORM synchronization when the API starts. Production uses the versioned migrations. Do not run migrations automatically during API startup.

Migration commands use `DATABASE_URL`, which must be the direct PostgreSQL URL. When `DATABASE_URL` is not already set in the process environment, the data source loads `server/.env.production` if that file exists (run the command from the `server` directory). `migration:verify-target`, `migration:run`, and `migration:revert` verify that the connected database name matches the URL and that the active schema is `public`; the run and revert commands print the verified target before changing it. TypeORM CLI commands such as `migration:show` and `migration:generate` use the configured URL but do not run this target verification, so check the URL before using them.

## Generate a migration

Point `DATABASE_URL` at a validation database before generating a migration. Build the server, then generate and review the SQL:

```powershell
$env:DATABASE_URL = '<validation-direct-postgresql-url>'
npm run build
npm run migration:generate -- src/database/migrations/DescribeChange
Remove-Item Env:DATABASE_URL
```

Review generated SQL, including indexes or database-only changes not represented in entity metadata. Never edit or regenerate a migration that has been shared or applied to a database.

## Apply migrations

Run migrations from a machine that can reach the target database before deploying code that depends on the new schema, or use your deployment platform's pre-deploy command if one is configured. Use a direct URL from the database provider's dashboard; do not use a pooled URL.

```powershell
$env:DATABASE_URL = '<direct-postgresql-url-for-the-target-database>'
npm run build
npm run migration:verify-target
npm run migration:show
npm run migration:run
Remove-Item Env:DATABASE_URL
```

`migration:run` applies pending migrations in one transaction and verifies that the connected database name matches the database in `DATABASE_URL` and that the active schema is `public`. Read the printed host and database carefully before running it. For a new production database, this applies the initial schema migration before the API deploy.

## Revert

`migration:revert` undoes the latest migration and may remove schema objects or data. Use it only after reviewing that migration's down operation and confirming the printed target. It is not part of normal deployment.
