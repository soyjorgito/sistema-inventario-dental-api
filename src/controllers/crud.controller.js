import { AppError } from '../utils/AppError.js';

const existe = (registro) => {
  if (!registro) throw new AppError(404, 'Registro no encontrado');
  return registro;
};

export const crearControlador = (Modelo) => ({
  listar: async (req, res) => res.json(await Modelo.listar(req.datos?.query)),
  obtener: async (req, res) => res.json(existe(await Modelo.obtener(req.datos.params.id))),
  crear: async (req, res) => res.status(201).json(await Modelo.crear(req.datos.body)),
  actualizar: async (req, res) =>
    res.json(existe(await Modelo.actualizar(req.datos.params.id, req.datos.body))),
  eliminar: async (req, res) => {
    existe(await Modelo.eliminar(req.datos.params.id));
    res.status(204).end();
  },
});
