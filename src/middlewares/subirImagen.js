const path = require('path');
const multer = require('multer');

// Guarda el archivo en /uploads con la fecha adelante, para que no se pisen nombres.
// Solo acepta imágenes de hasta 5 MB. Si no cumple, multer corta y el error llega a manejarErrores.
const almacenamiento = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, callback) => {
    const nombreSeguro = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    callback(null, Date.now() + '-' + nombreSeguro);
  },
});

const subirImagen = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith('image/')) {
      return callback(null, true);
    }
    const error = new Error('Solo se permiten imágenes');
    error.status = 400;
    callback(error);
  },
});

module.exports = { subirImagen };
