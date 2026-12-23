import { Router } from 'express';
import { compraController as c } from '../controllers/compra.controller.js';
import { soloRol } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import * as esquemas from '../validators/esquemas.js';

const router = Router();
const id = validar(esquemas.idParam, 'params');

router.use(soloRol('admin'));
router.get('/', validar(esquemas.paginacion, 'query'), c.listar);
router.get('/:id', id, c.obtener);
router.post('/', validar(esquemas.compra), c.crear);
router.patch('/:id/recibir', id, c.recibir);
router.patch('/:id/cancelar', id, c.cancelar);

export default router;
