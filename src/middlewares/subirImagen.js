const path = require('path');
const fs = require('fs/promises');
const multer = require('multer');

// Únicos formatos aceptados y la extensión con la que se guarda cada uno.
// SVG queda afuera a propósito: puede llevar código que el navegador ejecuta.
const extensionPorTipo = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// Guarda el archivo en /uploads con un nombre que arma el servidor (fecha + número al azar).
// La extensión sale del tipo aceptado, nunca del nombre que mandó el cliente.
const almacenamiento = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, callback) => {
    const nombre = Date.now() + '-' + Math.round(Math.random() * 1e9);
    callback(null, nombre + extensionPorTipo[file.mimetype]);
  },
});

// Hasta 5 MB y solo los tipos de la lista. Si no cumple, multer corta y el error llega a manejarErrores.
const subirImagen = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (extensionPorTipo[file.mimetype]) {
      return callback(null, true);
    }
    const error = new Error('Solo se permiten imágenes JPG, PNG o WebP');
    error.status = 400;
    callback(error);
  },
});

// El tipo lo declara el cliente y se puede falsear: acá se miran los primeros bytes del archivo
// ya guardado, que son distintos en cada formato (la "firma" del archivo).
async function esImagenReal(ruta) {
  const archivo = await fs.open(ruta, 'r');
  const { buffer } = await archivo.read(Buffer.alloc(12), 0, 12, 0);
  await archivo.close();

  const esJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const esPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const esWebp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return esJpg || esPng || esWebp;
}

module.exports = { subirImagen, esImagenReal };
