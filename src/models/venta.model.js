import { pool, transaccion } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

// Orden fijo al bloquear filas: evita bloqueos cruzados entre ventas simultáneas
const porProducto = (a, b) => a.producto_id - b.producto_id;

export const Venta = {
  async listar({ pagina, limite }) {
    const { rows } = await pool.query('SELECT * FROM ventas ORDER BY id DESC LIMIT $1 OFFSET $2', [
      limite, (pagina - 1) * limite,
    ]);
    return rows;
  },
  async obtener(id) {
    const { rows } = await pool.query('SELECT * FROM ventas WHERE id = $1', [id]);
    if (!rows[0]) return null;
    const items = await pool.query(
      `SELECT i.id, i.producto_id, p.nombre AS producto, i.cantidad, i.precio_unitario
       FROM venta_items i JOIN productos p ON p.id = i.producto_id WHERE venta_id = $1 ORDER BY i.id`,
      [id],
    );
    return { ...rows[0], items: items.rows };
  },
  crear({ cliente, items }, usuario) {
    return transaccion(async (db) => {
      const { rows: [venta] } = await db.query(
        'INSERT INTO ventas (usuario_id, cliente) VALUES ($1,$2) RETURNING id',
        [usuario.id, cliente],
      );
      for (const i of [...items].sort(porProducto)) {
        const { rows: [p] } = await db.query(
          `UPDATE productos SET stock = stock - $2 WHERE id = $1 AND activo AND stock >= $2
           RETURNING precio_venta, costo_promedio`,
          [i.producto_id, i.cantidad],
        );
        if (!p) throw new AppError(409, `Sin stock suficiente para el producto ${i.producto_id}`);
        if (i.precio_unitario !== undefined && usuario.rol !== 'admin') {
          throw new AppError(403, 'Solo un administrador puede cambiar el precio');
        }
        await db.query(
          `INSERT INTO venta_items (venta_id, producto_id, cantidad, precio_unitario, costo_unitario)
           VALUES ($1,$2,$3,$4,$5)`,
          [venta.id, i.producto_id, i.cantidad, i.precio_unitario ?? p.precio_venta, p.costo_promedio],
        );
      }
      const { rows } = await db.query(
        `UPDATE ventas SET total = (SELECT SUM(cantidad * precio_unitario) FROM venta_items WHERE venta_id = $1)
         WHERE id = $1 RETURNING *`,
        [venta.id],
      );
      return rows[0];
    });
  },
  anular(id) {
    return transaccion(async (db) => {
      const { rows: [venta] } = await db.query(
        `UPDATE ventas SET estado = 'anulada' WHERE id = $1 AND estado = 'completada' RETURNING *`,
        [id],
      );
      if (!venta) throw new AppError(409, 'La venta no existe o ya está anulada');
      const { rows: items } = await db.query(
        'SELECT producto_id, cantidad, costo_unitario FROM venta_items WHERE venta_id = $1 ORDER BY producto_id',
        [id],
      );
      for (const i of items) {
        await db.query(
          `UPDATE productos SET
             costo_promedio = (stock * costo_promedio + $2::int * $3::numeric) / (stock + $2::int),
             stock = stock + $2::int
           WHERE id = $1`,
          [i.producto_id, i.cantidad, i.costo_unitario],
        );
      }
      return venta;
    });
  },
};
