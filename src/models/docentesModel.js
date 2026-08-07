const { eq, and } = require('drizzle-orm');
const { db } = require('../database/client');
const { usuario } = require('../database/schema');

class UsuarioModel {
  getAllDocentes() {
    return db.select().from(usuario);
  }

  getDocenteByLegajo(legajo) {
    return db.select().from(usuario).where(eq(usuario.legajo, legajo));
  }

  getByEmailYPassword(email, password) {
    return db
      .select()
      .from(usuario)
      .where(and(eq(usuario.email, email), eq(usuario.password, password)));
  }

  createDocente(datos) {
    return db.insert(usuario).values(datos);
  }

  updateDocente(legajo, datos) {
    return db.update(usuario).set(datos).where(eq(usuario.legajo, legajo));
  }

  deleteDocente(legajo) {
    return db.delete(usuario).where(eq(usuario.legajo, legajo));
  }
}

module.exports = new UsuarioModel();
