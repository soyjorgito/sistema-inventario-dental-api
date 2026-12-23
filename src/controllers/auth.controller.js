import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Usuario } from '../models/usuario.model.js';
import { AppError } from '../utils/AppError.js';

// Hash de relleno: el login tarda igual exista o no el correo
const HASH_FALSO = bcrypt.hashSync('relleno', 12);

export async function login(req, res) {
  const { email, password } = req.datos.body;
  const usuario = await Usuario.buscarPorEmail(email);
  const valido = await bcrypt.compare(password, usuario?.password_hash ?? HASH_FALSO);
  if (!usuario || !valido) throw new AppError(401, 'Credenciales incorrectas');

  const token = jwt.sign({}, env.JWT_SECRET, { subject: String(usuario.id), expiresIn: env.JWT_EXPIRES_IN });
  res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } });
}

export async function registrar(req, res) {
  const { password, ...datos } = req.datos.body;
  res.status(201).json(await Usuario.crear({ ...datos, password_hash: await bcrypt.hash(password, 12) }));
}

export const perfil = (req, res) => res.json(req.usuario);
