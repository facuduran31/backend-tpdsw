const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { computadora } = require('../database/schema');

class ComputadoraModel {
  getAllComputadoras() {
    return db.select().from(computadora);
  }

  getComputadoraById(id) {
    return db.select().from(computadora).where(eq(computadora.idComputadora, id));
  }

  // Devuelve el id de la computadora creada
  async createComputadora(datos) {
    const [resultado] = await db.insert(computadora).values({
      procesador: datos.procesador,
      descripcionRam: datos.descripcionRam,
      descripcionAlmacenamiento: datos.descripcionAlmacenamiento,
      imagen: datos.imagen,
      laboratorioIdLaboratorio: datos.laboratorioIdLaboratorio,
    });
    return resultado.insertId;
  }

  updateComputadora(id, datos) {
    return db
      .update(computadora)
      .set({
        procesador: datos.procesador,
        descripcionRam: datos.descripcionRam,
        descripcionAlmacenamiento: datos.descripcionAlmacenamiento,
        imagen: datos.imagen,
        laboratorioIdLaboratorio: datos.laboratorioIdLaboratorio,
      })
      .where(eq(computadora.idComputadora, id));
  }

  deleteComputadora(id) {
    return db.delete(computadora).where(eq(computadora.idComputadora, id));
  }
}

module.exports = new ComputadoraModel();
