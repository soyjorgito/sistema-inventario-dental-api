// Uso: validar(esquema) para el body, validar(esquema, 'query' | 'params') para lo demás
export const validar = (esquema, origen = 'body') => (req, res, next) => {
  const resultado = esquema.safeParse(req[origen] ?? {});
  if (!resultado.success) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: resultado.error.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message })),
    });
  }
  req.datos = { ...req.datos, [origen]: resultado.data };
  next();
};
