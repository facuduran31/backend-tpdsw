const path = require('path');
const fs = require('fs/promises');
const ArchivoModel = require('../models/archivosModel');

// Borra un archivo de /uploads. Si ya no estaba en disco no pasa nada.
async function borrarDelDisco(ruta) {
  try {
    await fs.unlink(path.join(__dirname, '../..', ruta));
  } catch (errorDeDisco) {
    console.log('No se encontró el archivo en disco:', ruta);
  }
}

// Cuando una computadora deja de usar una imagen (porque se borró o porque se le cambió),
// la imagen se borra del todo si ninguna otra computadora la usa. Así uploads/ no junta huérfanas.
// Solo se tocan las imágenes subidas desde la app (las que están en la tabla files),
// nunca las de la semilla de demo.
async function borrarImagenSiNoSeUsa(ruta) {
  if (!ruta) {
    return;
  }
  const [archivo] = await ArchivoModel.getArchivoPorRuta(ruta);
  if (!archivo) {
    return;
  }
  const usos = await ArchivoModel.getComputadorasQueUsan(ruta);
  if (usos.length > 0) {
    return;
  }
  await ArchivoModel.deleteArchivo(archivo.id);
  await borrarDelDisco(ruta);
}

module.exports = { borrarDelDisco, borrarImagenSiNoSeUsa };
