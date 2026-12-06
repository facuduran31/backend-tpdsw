const multer = require('multer');

// Responde 404 en JSON cuando la ruta de /api no existe.
function rutaNoEncontrada(req, res) {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
}

// Último middleware: atrapa los errores que llegan con next(err).
// El detalle interno solo va al log del servidor, nunca al cliente.
function manejarErrores(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const mensaje =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'La imagen supera el máximo de 5 MB'
        : 'No se pudo subir el archivo';
    return res.status(400).json({ mensaje });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Errores propios con status (por ejemplo, un archivo que no es imagen)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ mensaje: err.message });
  }

  console.error(err);
  res.status(500).json({ mensaje: 'Error interno, intentá de nuevo' });
}

module.exports = { rutaNoEncontrada, manejarErrores };
