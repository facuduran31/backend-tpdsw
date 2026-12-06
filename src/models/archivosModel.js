const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { files } = require('../database/schema');

class ArchivoModel {
  getAllArchivos() {
    return db.select().from(files);
  }

  getArchivoById(id) {
    return db.select().from(files).where(eq(files.id, id));
  }

  createArchivo(datos) {
    return db.insert(files).values({
      nombre: datos.nombre,
      imagen: datos.imagen,
      fechaCreacion: new Date(),
    });
  }

  deleteArchivo(id) {
    return db.delete(files).where(eq(files.id, id));
  }
}

module.exports = new ArchivoModel();
