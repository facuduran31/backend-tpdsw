const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { files, computadora } = require('../database/schema');

class ArchivoModel {
  getAllArchivos() {
    return db.select().from(files);
  }

  getArchivoById(id) {
    return db.select().from(files).where(eq(files.id, id));
  }

  getArchivoPorRuta(ruta) {
    return db.select().from(files).where(eq(files.imagen, ruta));
  }

  // computadora.imagen guarda la ruta como texto (no hay clave foránea), así que se busca por esa ruta
  getComputadorasQueUsan(ruta) {
    return db
      .select({ idComputadora: computadora.idComputadora })
      .from(computadora)
      .where(eq(computadora.imagen, ruta));
  }

  // Devuelve el id del archivo registrado
  async createArchivo(datos) {
    const [resultado] = await db.insert(files).values({
      nombre: datos.nombre,
      imagen: datos.imagen,
      fechaCreacion: new Date(),
    });
    return resultado.insertId;
  }

  deleteArchivo(id) {
    return db.delete(files).where(eq(files.id, id));
  }
}

module.exports = new ArchivoModel();
