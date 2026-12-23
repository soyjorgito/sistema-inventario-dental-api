import app from './src/app.js';
import { env } from './src/config/env.js';
import { pool } from './src/config/db.js';

await pool.query('SELECT 1'); // falla rápido si no hay base de datos

const server = app.listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`API en http://localhost:${env.PORT}/api`);
});

const cerrar = () => server.close(() => pool.end());
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
