import dataSource from './data-source';

export interface VerifiedMigrationTarget {
  host: string;
  database: string;
  schema: string;
  serverVersion: string;
}

export async function verifyMigrationTarget(): Promise<VerifiedMigrationTarget> {
  const migrationUrl = process.env.DATABASE_URL;
  if (!migrationUrl) {
    throw new Error('DATABASE_URL is required for migrations.');
  }

  const url = new URL(migrationUrl);
  const urlDatabase = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!urlDatabase) {
    throw new Error('DATABASE_URL must include a database name.');
  }

  await dataSource.initialize();
  const [identity] = (await dataSource.query(
    'SELECT current_database() AS database, current_schema() AS schema, current_setting(\'server_version\') AS "serverVersion"',
  )) as Array<{ database: string; schema: string; serverVersion: string }>;

  if (identity.database !== urlDatabase || identity.schema !== 'public') {
    throw new Error(
      `Connected target ${identity.database}/${identity.schema} does not match DATABASE_URL database ${urlDatabase}/public.`,
    );
  }

  return {
    host: url.hostname,
    database: identity.database,
    schema: identity.schema,
    serverVersion: identity.serverVersion,
  };
}
