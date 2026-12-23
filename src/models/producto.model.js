import { pool } from '../config/db.js';
import { crearModelo } from './base.model.js';

const base = crearModelo('productos', [
  'sku', 'nombre', 'descripcion', 'marca', 'categoria_id', 'precio_venta', 'stock_minimo', 'activo',
]);

export const Producto = {
  ...base,
  async listar({ buscar, categoria_id, stock_bajo, pagina, limite }) {
    const filtros = ['p.activo'];
    const valores = [];
    if (buscar) {
      valores.push(`%${buscar.replace(/[\\%_]/g, '\\$&')}%`);
      filtros.push(`(p.nombre ILIKE $${valores.length} OR p.sku ILIKE $${valores.length})`);
    }
    if (categoria_id) {
      valores.push(categoria_id);
      filtros.push(`p.categoria_id = $${valores.length}`);
    }
    if (stock_bajo === 'true') filtros.push('p.stock <= p.stock_minimo');
    valores.push(limite, (pagina - 1) * limite);

    const { rows } = await pool.query(
      `SELECT p.*, c.nombre AS categoria FROM productos p
       JOIN categorias c ON c.id = p.categoria_id
       WHERE ${filtros.join(' AND ')}
       ORDER BY p.nombre, p.id LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
      valores,
    );
    return rows;
  },
  // Borrado lógico: se conserva el historial de compras y ventas
  async eliminar(id) {
    const { rowCount } = await pool.query('UPDATE productos SET activo = FALSE WHERE id = $1', [id]);
    return rowCount > 0;
  },
};
