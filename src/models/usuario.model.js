import { pool } from '../config/db.js';

export const Usuario = {
  async buscarPorEmail(email) {
    const { rows } = await pool.query('SELECT * FROM usuarios WHERE email = $1 AND activo', [email]);
    return rows[0];
  },
  async buscarActivo(id) {
    const { rows } = await pool.query('SELECT id, nombre, email, rol FROM usuarios WHERE id = $1 AND activo', [id]);
    return rows[0];
  },
  async crear({ nombre, email, password_hash, rol }) {
    const { rows } = await pool.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1,$2,$3,$4)
       RETURNING id, nombre, email, rol`,
      [nombre, email, password_hash, rol],
    );
    return rows[0];
  },
};
