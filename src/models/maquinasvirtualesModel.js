const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { maquinavirtual } = require('../database/schema');

class MaquinaVirtualModel {
  getAllMaquinasvirtuales() {
    return db.select().from(maquinavirtual);
  }

  getMaquinavirtualById(id) {
    return db.select().from(maquinavirtual).where(eq(maquinavirtual.idMaquinaVirtual, id));
  }

  // Devuelve el id de la máquina virtual creada
  async createMaquinavirtual(datos) {
    const [resultado] = await db.insert(maquinavirtual).values({
      sistemaOperativo: datos.sistemaOperativo,
      materias: datos.materias,
      programas: datos.programas,
    });
    return resultado.insertId;
  }

  updateMaquinavirtual(id, datos) {
    return db
      .update(maquinavirtual)
      .set({
        sistemaOperativo: datos.sistemaOperativo,
        materias: datos.materias,
        programas: datos.programas,
      })
      .where(eq(maquinavirtual.idMaquinaVirtual, id));
  }

  deleteMaquinavirtual(id) {
    return db.delete(maquinavirtual).where(eq(maquinavirtual.idMaquinaVirtual, id));
  }
}

module.exports = new MaquinaVirtualModel();
