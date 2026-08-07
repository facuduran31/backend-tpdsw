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

  createLaboratorio(datos) {
    return db.insert(laboratorio).values(datos);
  }

  updateLaboratorio(id, datos) {
    return db.update(laboratorio).set(datos).where(eq(laboratorio.idLaboratorio, id));
  }

  deleteLaboratorio(id) {
    return db.delete(laboratorio).where(eq(laboratorio.idLaboratorio, id));
  }
}

module.exports = new LaboratorioModel();
