import { pool, transaccion } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export const Compra = {
  async listar({ pagina, limite }) {
    const { rows } = await pool.query(
      `SELECT c.*, p.nombre AS proveedor, p.plataforma FROM compras c
       JOIN proveedores p ON p.id = c.proveedor_id
       ORDER BY c.id DESC LIMIT $1 OFFSET $2`,
      [limite, (pagina - 1) * limite],
    );
    return rows;
  },
  async obtener(id) {
    const { rows } = await pool.query('SELECT * FROM compras WHERE id = $1', [id]);
    if (!rows[0]) return null;
    const items = await pool.query(
      `SELECT i.*, p.nombre AS producto FROM compra_items i
       JOIN productos p ON p.id = i.producto_id WHERE compra_id = $1 ORDER BY i.id`,
      [id],
    );
    return { ...rows[0], items: items.rows };
  },
  crear(datos, usuarioId) {
    return transaccion(async (db) => {
      const tasa = datos.moneda === 'HNL' ? 1 : datos.tasa_cambio;
      const { rows: [compra] } = await db.query(
        `INSERT INTO compras (proveedor_id, usuario_id, referencia, fecha_compra, moneda, tasa_cambio, costo_envio, otros_costos)
         VALUES ($1,$2,$3,COALESCE($4, CURRENT_DATE),$5,$6,$7,$8) RETURNING *`,
        [datos.proveedor_id, usuarioId, datos.referencia, datos.fecha_compra, datos.moneda, tasa,
          datos.costo_envio, datos.otros_costos],
      );
      for (const i of datos.items) {
        await db.query(
          `INSERT INTO compra_items (compra_id, producto_id, cantidad, precio_unitario, fecha_vencimiento)
           VALUES ($1,$2,$3,$4,$5)`,
          [compra.id, i.producto_id, i.cantidad, i.precio_unitario, i.fecha_vencimiento],
        );
      }
      return compra;
    });
  },
  // Al recibir el paquete: sube el stock y recalcula el costo promedio en lempiras
  recibir(id) {
    return transaccion(async (db) => {
      const { rows: [compra] } = await db.query(
        `UPDATE compras SET estado = 'recibida', recibida_en = now()
         WHERE id = $1 AND estado = 'pendiente' RETURNING *`,
        [id],
      );
      if (!compra) throw new AppError(409, 'La compra no existe o no está pendiente');

      // El envío y otros costos se reparten según el valor de cada artículo
      const { rows: items } = await db.query(
        `SELECT producto_id, cantidad,
           precio_unitario * (1 + ($2::numeric + $3::numeric) / SUM(cantidad * precio_unitario) OVER ()) * $4::numeric AS costo
         FROM compra_items WHERE compra_id = $1 ORDER BY producto_id`,
        [id, compra.costo_envio, compra.otros_costos, compra.tasa_cambio],
      );
      for (const i of items) {
        await db.query(
          `UPDATE productos SET
             costo_promedio = (stock * costo_promedio + $2::int * $3::numeric) / (stock + $2::int),
             stock = stock + $2::int
           WHERE id = $1`,
          [i.producto_id, i.cantidad, i.costo],
        );
      }
      return compra;
    });
  },
  async cancelar(id) {
    const { rows } = await pool.query(
      `UPDATE compras SET estado = 'cancelada' WHERE id = $1 AND estado = 'pendiente' RETURNING *`,
      [id],
    );
    if (!rows[0]) throw new AppError(409, 'La compra no existe o no está pendiente');
    return rows[0];
  },
};
