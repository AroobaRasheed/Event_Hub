import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
const { Pool } = pkg;
import * as schema from './schema.ts';
import fs from 'fs';

// Global log array to expose diagnostics to our express server
if (!(global as any).dbLogs) {
  (global as any).dbLogs = [];
}

const logDbMsg = (msg: string) => {
  const formatted = `[DB-Connection] [${new Date().toISOString()}] ${msg}`;
  console.log(formatted);
  (global as any).dbLogs.push(formatted);
};

// Function to create a new connection pool.
export const createPool = () => {
  let sqlHost = process.env.SQL_HOST;
  
  // Robust environment detection based on K_SERVICE suffix (-dev- vs -pre-) and NODE_ENV
  const isDevelopment = !!(
    (process.env.K_SERVICE && process.env.K_SERVICE.includes("-dev-")) ||
    process.env.NODE_ENV === "development"
  );
  const isProduction = !isDevelopment;

  logDbMsg(`Initial SQL_HOST from environment: "${sqlHost || 'undefined'}"`);
  logDbMsg(`Environment info: NODE_ENV="${process.env.NODE_ENV || 'undefined'}", K_SERVICE="${process.env.K_SERVICE || 'undefined'}", isDevelopment=${isDevelopment}, isProduction=${isProduction}`);

  if (sqlHost) {
    let finalHost = sqlHost;
    if (fs.existsSync(sqlHost)) {
      logDbMsg(`SQL_HOST path "${sqlHost}" exists! Using it directly.`);
    } else {
      logDbMsg(`SQL_HOST path "${sqlHost}" does not exist on disk. Checking alternatives...`);
      let altHost = sqlHost;
      if (sqlHost.startsWith("/app/cloudsql/")) {
        altHost = sqlHost.replace("/app/cloudsql/", "/cloudsql/");
      } else if (sqlHost.startsWith("/cloudsql/")) {
        altHost = sqlHost.replace("/cloudsql/", "/app/cloudsql/");
      }

      if (fs.existsSync(altHost)) {
        logDbMsg(`Alternative path "${altHost}" exists! Setting SQL_HOST to alternative.`);
        finalHost = altHost;
      } else {
        logDbMsg(`Alternative path "${altHost}" also does not exist on disk. Falling back to original environment SQL_HOST: "${sqlHost}"`);
      }
    }
    sqlHost = finalHost;
  } else {
    logDbMsg(`Warning: SQL_HOST is not defined in environment variables.`);
  }

  return new Pool({
    host: sqlHost,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  });
};

// Create a pool instance.
const pool = createPool();

// Prevent unhandled pool-level errors from crashing the application
pool.on('error', (err) => {
  logDbMsg(`Unexpected error on idle SQL pool client: ${err.message || String(err)}`);
});

// Initialize Drizzle with the pool and schema.
export const db = drizzle(pool, { schema });
