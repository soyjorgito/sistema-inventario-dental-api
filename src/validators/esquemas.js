import { z } from 'zod';

z.config(z.locales.es());

const texto = (max) => z.string().trim().min(1).max(max);
const dinero = z.number().min(0).max(100_000_000).multipleOf(0.01);
const id = z.number().int().positive().max(2147483647);
const cantidad = z.number().int().positive().max(100_000);

export const idParam = z.object({ id: z.coerce.number().int().positive().max(2147483647) });

export const login = z.strictObject({ email: z.email().toLowerCase(), password: z.string().min(1).max(72) });

export const usuario = z.strictObject({
  nombre: texto(100),
  email: z.email().max(150).toLowerCase(),
  password: z.string().min(10).max(72),
  rol: z.enum(['admin', 'vendedor']),
});

export const categoria = z.strictObject({ nombre: texto(80), descripcion: texto(255).optional() });

export const proveedor = z.strictObject({
  nombre: texto(120),
  plataforma: z.enum(['temu', 'alibaba', 'aliexpress', 'amazon', 'facebook_marketplace', 'tienda_local', 'otro']),
  contacto: texto(150).optional(),
  url: z.url({ protocol: /^https?$/ }).max(500).optional(),
});

export const producto = z.strictObject({
  sku: texto(40).toUpperCase(),
  nombre: texto(150),
  descripcion: texto(1000).optional(),
  marca: texto(80).optional(),
  categoria_id: id,
  precio_venta: dinero,
  stock_minimo: z.number().int().min(0).max(100_000).optional(),
  activo: z.boolean().optional(),
}); // stock y costo NO se editan a mano: solo cambian con compras y ventas

export const parcial = (esquema) =>
  esquema.partial().refine((d) => Object.keys(d).length > 0, 'Envía al menos un campo');

export const filtroProductos = z.object({
  buscar: z.string().trim().max(100).optional(),
  categoria_id: z.coerce.number().int().positive().optional(),
  stock_bajo: z.enum(['true', 'false']).optional(),
  pagina: z.coerce.number().int().positive().max(100_000).default(1),
  limite: z.coerce.number().int().positive().max(100).default(20),
});

export const paginacion = filtroProductos.pick({ pagina: true, limite: true });

export const compra = z.strictObject({
  proveedor_id: id,
  referencia: texto(100).optional(),
  fecha_compra: z.iso.date().optional(),
  moneda: z.enum(['HNL', 'USD']),
  tasa_cambio: z.number().positive().max(1000).optional(),
  costo_envio: dinero.default(0),
  otros_costos: dinero.default(0),
  items: z.array(z.strictObject({
    producto_id: id,
    cantidad,
    precio_unitario: dinero.positive(),
    fecha_vencimiento: z.iso.date().optional(),
  })).min(1).max(200),
}).refine((c) => c.moneda === 'HNL' || c.tasa_cambio, {
  path: ['tasa_cambio'],
  message: 'La tasa de cambio es obligatoria en USD',
});

export const venta = z.strictObject({
  cliente: texto(150).optional(),
  items: z.array(z.strictObject({
    producto_id: id,
    cantidad,
    precio_unitario: dinero.optional(), // si no se envía, se usa el precio del producto
  })).min(1).max(200),
});
