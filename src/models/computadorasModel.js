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

  createComputadora(datos) {
    return db.insert(computadora).values({
      procesador: datos.procesador,
      descripcionRam: datos.descripcionRam,
      descripcionAlmacenamiento: datos.descripcionAlmacenamiento,
      imagen: datos.imagen,
      laboratorioIdLaboratorio: datos.laboratorio_idLaboratorio,
    });
  }

  updateComputadora(id, datos) {
    return db
      .update(computadora)
      .set({
        procesador: datos.procesador,
        descripcionRam: datos.descripcionRam,
        descripcionAlmacenamiento: datos.descripcionAlmacenamiento,
        imagen: datos.imagen,
        laboratorioIdLaboratorio: datos.laboratorio_idLaboratorio,
      })
      .where(eq(computadora.idComputadora, id));
  }

  deleteComputadora(id) {
    return db.delete(computadora).where(eq(computadora.idComputadora, id));
  }
}

module.exports = new ComputadoraModel();
