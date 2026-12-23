import pg from 'pg';
import { env } from './env.js';

pg.types.setTypeParser(1082, (v) => v); // DATE como 'YYYY-MM-DD', sin cambios de zona horaria

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DB_SSL === 'true' ? true : false,
});

export async function transaccion(trabajo) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await trabajo(client);
    await client.query('COMMIT');
    return resultado;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
