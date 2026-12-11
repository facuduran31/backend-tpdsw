const bcrypt = require('bcryptjs');
const { eq, or } = require('drizzle-orm');
const { db } = require('../database/client');
const { usuario, requerimiento } = require('../database/schema');

// Columnas que se pueden devolver al cliente: la contraseña nunca sale de acá
const columnasPublicas = {
  legajo: usuario.legajo,
  nombre: usuario.nombre,
  apellido: usuario.apellido,
  email: usuario.email,
  tipoUsuario: usuario.tipoUsuario,
};

class UsuarioModel {
  getAllDocentes() {
    return db.select(columnasPublicas).from(usuario);
  }

  getDocenteByLegajo(legajo) {
    return db.select(columnasPublicas).from(usuario).where(eq(usuario.legajo, legajo));
  }

  getByEmail(email) {
    return db.select(columnasPublicas).from(usuario).where(eq(usuario.email, email));
  }

  // Único método que trae la contraseña (el hash), solo para comparar en el login
  getParaLogin(email) {
    return db.select().from(usuario).where(eq(usuario.email, email));
  }

  // Compara una contraseña con el hash guardado, sin devolver el hash
  async passwordEsCorrecta(legajo, password) {
    const [fila] = await db.select({ password: usuario.password }).from(usuario).where(eq(usuario.legajo, legajo));
    return fila ? bcrypt.compare(password, fila.password) : false;
  }

  // Un usuario con requerimientos cargados (como docente o como encargado) no se puede borrar
  async tieneRequerimientos(legajo) {
    const filas = await db
      .select({ id: requerimiento.idRequerimiento })
      .from(requerimiento)
      .where(or(eq(requerimiento.legajoDocente, legajo), eq(requerimiento.legajoEncargado, legajo)))
      .limit(1);
    return filas.length > 0;
  }

  async createDocente(datos) {
    const passwordHasheada = await bcrypt.hash(datos.password, 10);
    return db.insert(usuario).values({
      legajo: datos.legajo,
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: datos.email,
      password: passwordHasheada,
      tipoUsuario: datos.tipoUsuario,
    });
  }

  // El legajo no se cambia. La contraseña y el tipo solo se cambian si vienen en los datos.
  async updateDocente(legajo, datos) {
    const cambios = {
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: datos.email,
    };
    if (datos.password) {
      cambios.password = await bcrypt.hash(datos.password, 10);
    }
    if (datos.tipoUsuario) {
      cambios.tipoUsuario = datos.tipoUsuario;
    }
    return db.update(usuario).set(cambios).where(eq(usuario.legajo, legajo));
  }

  deleteDocente(legajo) {
    return db.delete(usuario).where(eq(usuario.legajo, legajo));
  }
}

module.exports = new UsuarioModel();
