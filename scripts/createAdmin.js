import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import { Usuario } from '../src/models/usuario.model.js';
import { usuario } from '../src/validators/esquemas.js';

const datos = usuario.parse({
  nombre: process.env.ADMIN_NOMBRE,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  rol: 'admin',
});
const { password, ...resto } = datos;
await Usuario.crear({ ...resto, password_hash: await bcrypt.hash(password, 12) });
console.log(`Administrador creado: ${resto.email}`);
await pool.end();
