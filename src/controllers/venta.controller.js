import { Venta } from '../models/venta.model.js';
import { crearControlador } from './crud.controller.js';

const { listar, obtener } = crearControlador(Venta);

export const ventaController = {
  listar,
  obtener,
  crear: async (req, res) => res.status(201).json(await Venta.crear(req.datos.body, req.usuario)),
  anular: async (req, res) => res.json(await Venta.anular(req.datos.params.id)),
};
