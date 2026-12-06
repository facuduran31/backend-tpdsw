// Valida req.body con un esquema de zod. Si no cumple, responde 400 con un mensaje por campo.
function validar(esquema) {
  return (req, res, next) => {
    const resultado = esquema.safeParse(req.body);

    if (!resultado.success) {
      const errores = resultado.error.issues.map((problema) => ({
        campo: problema.path.join('.'),
        mensaje: problema.message,
      }));
      return res.status(400).json({ mensaje: 'Datos inválidos', errores });
    }

    // Reemplaza el body por los datos limpios: los campos que el esquema no conoce se descartan
    req.body = resultado.data;
    next();
  };
}

module.exports = { validar };
