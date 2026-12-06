const { z } = require('zod');

const esquemaMaquinaVirtual = z.object({
  sistemaOperativo: z
    .string({ error: 'Ingresá el sistema operativo' })
    .trim()
    .min(1, 'Ingresá el sistema operativo')
    .max(100, 'El sistema operativo puede tener hasta 100 caracteres'),
  materias: z
    .string({ error: 'Ingresá las materias' })
    .trim()
    .min(1, 'Ingresá las materias')
    .max(300, 'Las materias pueden tener hasta 300 caracteres'),
  programas: z
    .string({ error: 'Ingresá los programas' })
    .trim()
    .min(1, 'Ingresá los programas')
    .max(500, 'Los programas pueden tener hasta 500 caracteres'),
});

module.exports = { esquemaMaquinaVirtual };
