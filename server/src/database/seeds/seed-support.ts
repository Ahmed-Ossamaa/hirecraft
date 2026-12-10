import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSource, type QueryRunner } from 'typeorm';

export interface SeedOptions {
  dryRun: boolean;
  production: boolean;
}

export function parseSeedOptions(args: string[]): SeedOptions {
  const supported = new Set(['--dry-run', '--production']);
  const unknown = args.find((argument) => !supported.has(argument));
  if (unknown) {
    throw new Error(`Unsupported seed option: ${unknown}`);
  }

  return {
    dryRun: args.includes('--dry-run'),
    production: args.includes('--production'),
  };
}

export function loadSeedEnvironment(options: SeedOptions): void {
  if (!options.production) {
    const developmentEnv = resolve(process.cwd(), '.env.development');
    if (existsSync(developmentEnv)) {
      process.loadEnvFile(developmentEnv);
    }
  }

  if (options.production && process.env.NODE_ENV !== 'production') {
    throw new Error(
      'Production seeding requires NODE_ENV=production and the --production option. Supply DATABASE_URL and seed credentials to this one-off process.',
    );
  }
  if (!options.production && process.env.NODE_ENV === 'production') {
    throw new Error(
      'Development seeding refuses NODE_ENV=production; use the explicit production seed option.',
    );
  }
}

export function makeSeedDataSource(
  entities: Function[],
  options: SeedOptions,
): DataSource {
  if (options.production) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        'Production seeding requires DATABASE_URL to contain the direct PostgreSQL URL.',
      );
    }

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error('DATABASE_URL must be a valid PostgreSQL URL.');
    }
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
      throw new Error('DATABASE_URL must use PostgreSQL.');
    }
    if (
      parsed.hostname.endsWith('.neon.tech') &&
      parsed.hostname.includes('-pooler')
    ) {
      throw new Error(
        'Production seeding requires the direct DATABASE_URL, not a Neon pooled URL.',
      );
    }

    return new DataSource({
      type: 'postgres',
      url,
      entities,
      synchronize: false,
      migrationsRun: false,
      logging: false,
    });
  }

  const host = process.env.DATABASE_HOST;
  const database = process.env.DATABASE_NAME;
  const username = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD;
  if (!host || !database || !username || !password) {
    throw new Error(
      '.env.development must define DATABASE_HOST, DATABASE_NAME, DATABASE_USER, and DATABASE_PASSWORD.',
    );
  }
  if (host.toLowerCase().endsWith('.neon.tech')) {
    throw new Error('Development seeding refuses Neon hosts.');
  }

  return new DataSource({
    type: 'postgres',
    host,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    database,
    username,
    password,
    entities,
    synchronize: false,
    migrationsRun: false,
    logging: false,
    ssl:
      process.env.DATABASE_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false,
  });
}

export async function verifySeedTarget(
  queryRunner: QueryRunner,
  source: DataSource,
  options: SeedOptions,
): Promise<{ database: string; schema: string }> {
  const [identity] = (await queryRunner.query(
    'SELECT current_database() AS database, current_schema() AS schema',
  )) as Array<{ database: string; schema: string }>;

  const configuredDatabase = options.production
    ? decodeURIComponent(new URL(process.env.DATABASE_URL!).pathname.slice(1))
    : String(source.options.database);
  if (identity.database !== configuredDatabase) {
    throw new Error(
      `Connected database ${identity.database} does not match the configured URL/database ${configuredDatabase}.`,
    );
  }
  if (identity.schema !== 'public') {
    throw new Error('Seeding only supports the public schema.');
  }

  return { database: identity.database, schema: identity.schema };
}
