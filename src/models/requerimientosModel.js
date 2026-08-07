const { eq } = require('drizzle-orm');
const { db } = require('../database/client');
const { requerimiento } = require('../database/schema');

class RequerimientoModel {
  getAllRequerimientos() {
    return db.select().from(requerimiento);
  }

  getRequerimientoById(id) {
    return db.select().from(requerimiento).where(eq(requerimiento.idRequerimiento, id));
  }

  getRequerimientoByIdDocente(legajoDocente) {
    return db.select().from(requerimiento).where(eq(requerimiento.legajoDocente, legajoDocente));
  }

  createRequerimiento(datos) {
    return db.insert(requerimiento).values({
      tipoRequerimiento: datos.tipoRequerimiento,
      estado: datos.estado,
      comentarioEncargado: datos.comentarioEncargado,
      legajoEncargado: datos.legajoEncargado,
      legajoDocente: datos.legajoDocente,
      hdmi: datos.hdmi ? 1 : 0,
      vga: datos.vga ? 1 : 0,
      mouse: datos.mouse ? 1 : 0,
      fechaInicio: datos.fechaInicio,
      fechaFin: datos.fechaFin,
      horaInicio: datos.horaInicio,
      horaFin: datos.horaFin,
      materia: datos.materia,
      zapatilla: datos.zapatilla ? 1 : 0,
      proyector: datos.proyector ? 1 : 0,
      tipoReserva: datos.tipoReserva,
      descripcion: datos.descripcion,
    });
  }

  updateRequerimiento(id, datos) {
    return db
      .update(requerimiento)
      .set({
        tipoRequerimiento: datos.tipoRequerimiento,
        estado: datos.estado,
        comentarioEncargado: datos.comentarioEncargado,
        legajoEncargado: datos.legajoEncargado,
        legajoDocente: datos.legajoDocente,
        hdmi: datos.hdmi,
        vga: datos.vga,
        mouse: datos.mouse,
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
        horaInicio: datos.horaInicio,
        horaFin: datos.horaFin,
        materia: datos.materia,
        zapatilla: datos.zapatilla,
        proyector: datos.proyector,
        tipoReserva: datos.tipoReserva,
        descripcion: datos.descripcion,
      })
      .where(eq(requerimiento.idRequerimiento, id));
  }

  deleteRequerimiento(id) {
    return db.delete(requerimiento).where(eq(requerimiento.idRequerimiento, id));
  }
}

module.exports = new RequerimientoModel();
