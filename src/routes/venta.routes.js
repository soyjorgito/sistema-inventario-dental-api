import { Router } from 'express';
import { ventaController as c } from '../controllers/venta.controller.js';
import { soloRol } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import * as esquemas from '../validators/esquemas.js';

const router = Router();
const id = validar(esquemas.idParam, 'params');

router.get('/', validar(esquemas.paginacion, 'query'), c.listar);
router.get('/:id', id, c.obtener);
router.post('/', validar(esquemas.venta), c.crear);
router.patch('/:id/anular', soloRol('admin'), id, c.anular);

export default router;
