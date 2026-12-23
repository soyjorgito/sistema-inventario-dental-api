import { readFile } from 'node:fs/promises';
import { pool } from '../src/config/db.js';

await pool.query(await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8'));
console.log('Tablas creadas');
await pool.end();
