import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, registrar, perfil } from '../controllers/auth.controller.js';
import { autenticar, soloRol } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import * as esquemas from '../validators/esquemas.js';

const router = Router();
const limiteLogin = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true });

router.post('/login', limiteLogin, validar(esquemas.login), login);
router.get('/perfil', autenticar, perfil);
router.post('/usuarios', autenticar, soloRol('admin'), validar(esquemas.usuario), registrar);

export default router;
