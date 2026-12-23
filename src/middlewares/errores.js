const erroresPg = {
  23505: [409, 'Ya existe un registro con ese valor'],
  23503: [409, 'El registro relacionado no existe o está en uso'],
  23514: [400, 'Un valor no cumple las reglas permitidas'],
  22003: [400, 'Número fuera de rango'],
};

export const noEncontrado = (req, res) => res.status(404).json({ error: 'Ruta no encontrada' });

// Express 5 envía aquí los errores de funciones async, sin try/catch en controladores
export function manejarErrores(err, req, res, next) {
  if (res.headersSent) return next(err);
  const [status, mensaje] = erroresPg[err.code] ?? [err.status ?? 500, err.message];
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Error interno del servidor' : mensaje });
}
