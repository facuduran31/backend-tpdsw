const { z } = require('zod');

const esquemaComputadora = z.object({
  procesador: z
    .string({ error: 'Ingresá el procesador' })
    .trim()
    .min(1, 'Ingresá el procesador')
    .max(100, 'El procesador puede tener hasta 100 caracteres'),
  descripcionRam: z
    .string({ error: 'Ingresá la memoria RAM' })
    .trim()
    .min(1, 'Ingresá la memoria RAM')
    .max(100, 'La memoria RAM puede tener hasta 100 caracteres'),
  descripcionAlmacenamiento: z
    .string({ error: 'Ingresá el almacenamiento' })
    .trim()
    .min(1, 'Ingresá el almacenamiento')
    .max(200, 'El almacenamiento puede tener hasta 200 caracteres'),
  laboratorioIdLaboratorio: z
    .number({ error: 'Elegí un laboratorio' })
    .int('Elegí un laboratorio')
    .positive('Elegí un laboratorio'),
  imagen: z.string().max(255, 'La ruta de la imagen es demasiado larga').nullish(),
});

module.exports = { esquemaComputadora };
