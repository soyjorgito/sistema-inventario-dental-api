import { Compra } from '../models/compra.model.js';
import { crearControlador } from './crud.controller.js';

const { listar, obtener } = crearControlador(Compra);

export const compraController = {
  listar,
  obtener,
  crear: async (req, res) => res.status(201).json(await Compra.crear(req.datos.body, req.usuario.id)),
  recibir: async (req, res) => res.json(await Compra.recibir(req.datos.params.id)),
  cancelar: async (req, res) => res.json(await Compra.cancelar(req.datos.params.id)),
};
