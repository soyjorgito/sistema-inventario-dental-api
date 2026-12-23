import { crearModelo } from './base.model.js';

export const Categoria = crearModelo('categorias', ['nombre', 'descripcion']);
export const Proveedor = crearModelo('proveedores', ['nombre', 'plataforma', 'contacto', 'url']);
