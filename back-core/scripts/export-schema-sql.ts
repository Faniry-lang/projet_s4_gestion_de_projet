import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

function loadDotEnvFile(envPath: string): void {
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const idx = line.indexOf('=');
    if (idx <= 0) {
      continue;
    }

    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  const projectRoot = process.cwd();
  loadDotEnvFile(path.join(projectRoot, '.env'));

  const schemaName = process.env.TYPEORM_SCHEMA_EXPORT || 'public';
  const outputPath = path.resolve(projectRoot, '..', 'sql_v2', 'schema-from-entities.sql');
  const entitiesDir = path.resolve(projectRoot, 'src', 'entities');

  const entityFiles = fs
    .readdirSync(entitiesDir)
    .filter((file) => /\.(ts|js)$/.test(file))
    .filter((file) => !/view/i.test(file))
    .map((file) => path.join(entitiesDir, file));

  const skippedViewFiles = fs
    .readdirSync(entitiesDir)
    .filter((file) => /\.(ts|js)$/.test(file))
    .filter((file) => /view/i.test(file));

  if (entityFiles.length === 0) {
    throw new Error('No entity files found for schema export.');
  }

  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL || undefined,
    host: process.env.DATABASE_HOST,
    port: process.env.DATABASE_PORT ? +process.env.DATABASE_PORT : undefined,
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_DATABASE,
    schema: schemaName === 'public' ? undefined : schemaName,
    entities: entityFiles,
    synchronize: false,
    logging: false,
  });

  await dataSource.initialize();

  try {
    const schemaBuilder = dataSource.driver.createSchemaBuilder();
    const sqlInMemory = await schemaBuilder.log();

    const header = [
      '-- Auto-generated from TypeORM entities',
      '-- Generated at: ' + new Date().toISOString(),
      '',
      'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";',
      'CREATE EXTENSION IF NOT EXISTS postgis;',
      '',
    ];

    if (schemaName !== 'public') {
      header.splice(
        header.length - 1,
        0,
        `CREATE SCHEMA IF NOT EXISTS "${schemaName}";`,
        `SET search_path TO "${schemaName}", public;`,
      );
    }

    const body = sqlInMemory.upQueries
      .map((q) => q.query.trim())
      .filter((query) => !/^CREATE TABLE\s+"spatial_ref_sys"/i.test(query))
      .filter((query) => !/^CREATE UNIQUE INDEX\s+".*_pkey"/i.test(query))
      .map((query) => (query.endsWith(';') ? query : `${query};`));

    const sql = [...header, ...body, ''].join('\n');

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, sql, 'utf8');

    console.log(`SQL schema exported to: ${outputPath}`);
    console.log(`Total statements: ${body.length}`);
    if (skippedViewFiles.length > 0) {
      console.log(`Skipped view entities: ${skippedViewFiles.join(', ')}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error) => {
  console.error('Failed to export SQL schema from entities.');
  console.error(error);
  process.exit(1);
});
