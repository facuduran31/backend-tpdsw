const bcrypt = require('bcryptjs');
const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { usuario } = require('../database/schema');

class UsuarioModel {
  getAllDocentes() {
    return db.select().from(usuario);
  }

  getDocenteByLegajo(legajo) {
    return db.select().from(usuario).where(eq(usuario.legajo, legajo));
  }

  getByEmail(email) {
    return db.select().from(usuario).where(eq(usuario.email, email));
  }

  async createDocente(datos) {
    const passwordHasheada = await bcrypt.hash(datos.password, 10);
    return db.insert(usuario).values({ ...datos, password: passwordHasheada });
  }

  async updateDocente(legajo, datos) {
    const datosActualizados = { ...datos };
    if (datosActualizados.password) {
      datosActualizados.password = await bcrypt.hash(datosActualizados.password, 10);
    } else {
      delete datosActualizados.password;
    }
    return db.update(usuario).set(datosActualizados).where(eq(usuario.legajo, legajo));
  }

  deleteDocente(legajo) {
    return db.delete(usuario).where(eq(usuario.legajo, legajo));
  }
}

module.exports = new UsuarioModel();
