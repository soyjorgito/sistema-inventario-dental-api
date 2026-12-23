import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Usuario } from '../models/usuario.model.js';
import { AppError } from '../utils/AppError.js';

export async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Token requerido');

  let datos;
  try {
    datos = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Token inválido o expirado');
  }
  // Se consulta la BD para que un usuario desactivado pierda el acceso de inmediato
  const usuario = await Usuario.buscarActivo(datos.sub);
  if (!usuario) throw new AppError(401, 'Usuario no autorizado');
  req.usuario = usuario;
  next();
}

export const soloRol = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) throw new AppError(403, 'No tienes permiso');
  next();
};
