import { Router } from 'express';
import { crearControlador } from '../controllers/crud.controller.js';
import { soloRol } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { idParam, parcial } from '../validators/esquemas.js';

export function crudRoutes(Modelo, esquema, filtro) {
  const router = Router();
  const c = crearControlador(Modelo);
  const admin = soloRol('admin');
  const id = validar(idParam, 'params');

  router.get('/', filtro ? validar(filtro, 'query') : [], c.listar);
  router.get('/:id', id, c.obtener);
  router.post('/', admin, validar(esquema), c.crear);
  router.patch('/:id', admin, id, validar(parcial(esquema)), c.actualizar);
  router.delete('/:id', admin, id, c.eliminar);
  return router;
}
