const { eq, and, inArray, desc, getTableColumns } = require('drizzle-orm');
const { db } = require('../database/client');
const { requerimiento, usuario, laboratorio } = require('../database/schema');

// Todas las columnas del requerimiento, más el nombre del docente y del laboratorio (join)
const columnasListado = {
  ...getTableColumns(requerimiento),
  nombreDocente: usuario.nombre,
  apellidoDocente: usuario.apellido,
  nombreLaboratorio: laboratorio.nombreLaboratorio,
};

// Para un solo requerimiento se agrega además el email del docente
const columnasDetalle = { ...columnasListado, emailDocente: usuario.email };

// Datos que el docente carga al crear o editar. Los recursos se guardan siempre como 0/1.
function datosDelDocente(datos) {
  return {
    tipoRequerimiento: datos.tipoRequerimiento,
    descripcion: datos.descripcion ?? null,
    materia: datos.materia ?? null,
    tipoReserva: datos.tipoReserva ?? null,
    fechaInicio: datos.fechaInicio ?? null,
    fechaFin: datos.fechaFin ?? null,
    horaInicio: datos.horaInicio ?? null,
    horaFin: datos.horaFin ?? null,
    hdmi: datos.hdmi ? 1 : 0,
    vga: datos.vga ? 1 : 0,
    mouse: datos.mouse ? 1 : 0,
    zapatilla: datos.zapatilla ? 1 : 0,
    proyector: datos.proyector ? 1 : 0,
  };
}

class RequerimientoModel {
  // Listado con filtro opcional por estados y por docente
  getRequerimientos({ estados, legajoDocente }) {
    const condiciones = [];
    if (estados && estados.length > 0) {
      condiciones.push(inArray(requerimiento.estado, estados));
    }
    if (legajoDocente) {
      condiciones.push(eq(requerimiento.legajoDocente, legajoDocente));
    }

    return db
      .select(columnasListado)
      .from(requerimiento)
      .leftJoin(usuario, eq(requerimiento.legajoDocente, usuario.legajo))
      .leftJoin(laboratorio, eq(requerimiento.idLaboratorio, laboratorio.idLaboratorio))
      .where(and(...condiciones))
      .orderBy(desc(requerimiento.idRequerimiento));
  }

  // Un requerimiento con los datos del docente y del laboratorio
  getRequerimientoById(id) {
    return db
      .select(columnasDetalle)
      .from(requerimiento)
      .leftJoin(usuario, eq(requerimiento.legajoDocente, usuario.legajo))
      .leftJoin(laboratorio, eq(requerimiento.idLaboratorio, laboratorio.idLaboratorio))
      .where(eq(requerimiento.idRequerimiento, id));
  }

  // Todo requerimiento nuevo nace Pendiente, sin importar lo que mande el cliente. Devuelve el id.
  async createRequerimiento(datos, legajoDocente) {
    const [resultado] = await db.insert(requerimiento).values({
      ...datosDelDocente(datos),
      estado: 'Pendiente',
      legajoDocente,
    });
    return resultado.insertId;
  }

  // Edición hecha por el docente: no toca estado, encargado ni comentario
  updateRequerimiento(id, datos) {
    return db
      .update(requerimiento)
      .set(datosDelDocente(datos))
      .where(eq(requerimiento.idRequerimiento, id));
  }

  // Atención del encargado: estado, comentario, laboratorio y quién lo atendió
  atenderRequerimiento(id, cambios) {
    return db
      .update(requerimiento)
      .set({
        estado: cambios.estado,
        comentarioEncargado: cambios.comentarioEncargado,
        idLaboratorio: cambios.idLaboratorio,
        legajoEncargado: cambios.legajoEncargado,
      })
      .where(eq(requerimiento.idRequerimiento, id));
  }

  cambiarEstado(id, estado) {
    return db.update(requerimiento).set({ estado }).where(eq(requerimiento.idRequerimiento, id));
  }

  deleteRequerimiento(id) {
    return db.delete(requerimiento).where(eq(requerimiento.idRequerimiento, id));
  }
}

module.exports = new RequerimientoModel();
