const { z } = require('zod');

const esquemaLaboratorio = z.object({
  nombreLaboratorio: z
    .string({ error: 'Ingresá el nombre del laboratorio' })
    .trim()
    .min(1, 'Ingresá el nombre del laboratorio')
    .max(100, 'El nombre puede tener hasta 100 caracteres'),
});

module.exports = { esquemaLaboratorio };
