import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { Categoria, Proveedor } from '../models/catalogo.model.js';
import { Producto } from '../models/producto.model.js';
import * as esquemas from '../validators/esquemas.js';
import authRoutes from './auth.routes.js';
import { crudRoutes } from './crud.routes.js';
import compraRoutes from './compra.routes.js';
import ventaRoutes from './venta.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));
router.use('/auth', authRoutes);

router.use(autenticar); // todo lo de abajo requiere sesión
router.use('/categorias', crudRoutes(Categoria, esquemas.categoria));
router.use('/proveedores', crudRoutes(Proveedor, esquemas.proveedor));
router.use('/productos', crudRoutes(Producto, esquemas.producto, esquemas.filtroProductos));
router.use('/compras', compraRoutes);
router.use('/ventas', ventaRoutes);

export default router;
