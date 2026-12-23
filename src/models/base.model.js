import { pool } from '../config/db.js';

// CRUD reutilizable. `tabla` y `columnas` vienen solo del código, nunca del usuario.
export function crearModelo(tabla, columnas) {
  const filtrar = (datos) => columnas.filter((c) => datos[c] !== undefined);

  return {
    async listar() {
      const { rows } = await pool.query(`SELECT * FROM ${tabla} ORDER BY nombre`);
      return rows;
    },
    async obtener(id) {
      const { rows } = await pool.query(`SELECT * FROM ${tabla} WHERE id = $1`, [id]);
      return rows[0];
    },
    async crear(datos) {
      const cols = filtrar(datos);
      const { rows } = await pool.query(
        `INSERT INTO ${tabla} (${cols.join(', ')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
        cols.map((c) => datos[c]),
      );
      return rows[0];
    },
    async actualizar(id, datos) {
      const cols = filtrar(datos);
      const { rows } = await pool.query(
        `UPDATE ${tabla} SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} WHERE id = $1 RETURNING *`,
        [id, ...cols.map((c) => datos[c])],
      );
      return rows[0];
    },
    async eliminar(id) {
      const { rowCount } = await pool.query(`DELETE FROM ${tabla} WHERE id = $1`, [id]);
      return rowCount > 0;
    },
  };
}
