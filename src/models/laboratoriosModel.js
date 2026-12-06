const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { laboratorio, computadora } = require('../database/schema');

class LaboratorioModel {
  getAllLaboratorios() {
    return db.select().from(laboratorio);
  }

  getLaboratorioById(id) {
    return db.select().from(laboratorio).where(eq(laboratorio.idLaboratorio, id));
  }

  getComputadorasByLaboratorioId(id) {
    return db.select().from(computadora).where(eq(computadora.laboratorioIdLaboratorio, id));
  }

  // Devuelve el id del laboratorio creado
  async createLaboratorio(datos) {
    const [resultado] = await db.insert(laboratorio).values({
      nombreLaboratorio: datos.nombreLaboratorio,
    });
    return resultado.insertId;
  }

  updateLaboratorio(id, datos) {
    return db
      .update(laboratorio)
      .set({ nombreLaboratorio: datos.nombreLaboratorio })
      .where(eq(laboratorio.idLaboratorio, id));
  }

  deleteLaboratorio(id) {
    return db.delete(laboratorio).where(eq(laboratorio.idLaboratorio, id));
  }
}

module.exports = new LaboratorioModel();
