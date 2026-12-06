const { z } = require('zod');

const estados = ['Pendiente', 'Atendido', 'Finalizado', 'Cancelado'];

const fecha = (mensaje) =>
  z
    .string({ error: mensaje })
    .regex(/^\d{4}-\d{2}-\d{2}$/, mensaje)
    .refine((texto) => !Number.isNaN(Date.parse(texto)), mensaje);

const hora = (mensaje) =>
  z.string({ error: mensaje }).regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, mensaje);

// Los recursos se pueden mandar como true/false o como 1/0 (así los devuelve la base)
const recurso = z.union([z.boolean(), z.literal(0), z.literal(1)]).optional();

// Alta y edición del docente. Lo que no está acá (estado, legajoEncargado, etc.) se descarta.
const esquemaRequerimiento = z
  .object({
    tipoRequerimiento: z.enum(['Reserva de laboratorio', 'Otro'], {
      error: 'Elegí el tipo de requerimiento',
    }),
    descripcion: z.string().trim().max(45, 'La descripción puede tener hasta 45 caracteres').nullish(),
    materia: z.string().trim().max(45, 'La materia puede tener hasta 45 caracteres').nullish(),
    tipoReserva: z
      .enum(['Anual', 'Cuatrimestral', 'Por fecha'], { error: 'Elegí el tipo de reserva' })
      .nullish(),
    fechaInicio: fecha('Ingresá una fecha de inicio válida (AAAA-MM-DD)').nullish(),
    fechaFin: fecha('Ingresá una fecha de fin válida (AAAA-MM-DD)').nullish(),
    horaInicio: hora('Ingresá una hora de inicio válida (HH:MM)').nullish(),
    horaFin: hora('Ingresá una hora de fin válida (HH:MM)').nullish(),
    hdmi: recurso,
    vga: recurso,
    mouse: recurso,
    zapatilla: recurso,
    proyector: recurso,
  })
  .superRefine((datos, ctx) => {
    const agregarError = (campo, mensaje) => ctx.addIssue({ code: 'custom', path: [campo], message: mensaje });

    if (datos.tipoRequerimiento === 'Otro') {
      if (!datos.descripcion) {
        agregarError('descripcion', 'Ingresá la descripción del requerimiento');
      }
      return;
    }

    // Reserva de laboratorio: todos estos datos son obligatorios
    if (!datos.materia) agregarError('materia', 'Ingresá la materia');
    if (!datos.tipoReserva) agregarError('tipoReserva', 'Elegí el tipo de reserva');
    if (!datos.fechaInicio) agregarError('fechaInicio', 'Ingresá la fecha de inicio');
    if (!datos.fechaFin) agregarError('fechaFin', 'Ingresá la fecha de fin');
    if (!datos.horaInicio) agregarError('horaInicio', 'Ingresá la hora de inicio');
    if (!datos.horaFin) agregarError('horaFin', 'Ingresá la hora de fin');

    // Las fechas AAAA-MM-DD y las horas HH:MM se pueden comparar como texto
    if (datos.fechaInicio && datos.fechaFin && datos.fechaFin < datos.fechaInicio) {
      agregarError('fechaFin', 'La fecha de fin no puede ser anterior a la de inicio');
    }
    if (datos.horaInicio && datos.horaFin && datos.horaFin.slice(0, 5) <= datos.horaInicio.slice(0, 5)) {
      agregarError('horaFin', 'La hora de fin debe ser posterior a la de inicio');
    }
  });

// El encargado atiende un requerimiento: lo pasa a Atendido o Finalizado
const esquemaAtender = z.object({
  estado: z.enum(['Atendido', 'Finalizado'], { error: 'El estado debe ser Atendido o Finalizado' }),
  comentarioEncargado: z
    .string()
    .trim()
    .max(1000, 'El comentario puede tener hasta 1000 caracteres')
    .nullish(),
  idLaboratorio: z
    .number({ error: 'Elegí un laboratorio válido' })
    .int('Elegí un laboratorio válido')
    .positive('Elegí un laboratorio válido')
    .nullish(),
});

module.exports = { estados, esquemaRequerimiento, esquemaAtender };
