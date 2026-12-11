const { z } = require('zod');

const tiposDeUsuario = ['Docente', 'Encargado'];

const nombre = z
  .string({ error: 'Ingresá el nombre' })
  .trim()
  .min(1, 'Ingresá el nombre')
  .max(100, 'El nombre puede tener hasta 100 caracteres');

const apellido = z
  .string({ error: 'Ingresá el apellido' })
  .trim()
  .min(1, 'Ingresá el apellido')
  .max(100, 'El apellido puede tener hasta 100 caracteres');

const email = z
  .email({ error: 'Ingresá un email válido' })
  .max(100, 'El email puede tener hasta 100 caracteres');

const tipoUsuario = z.enum(tiposDeUsuario, { error: 'El tipo de usuario debe ser Docente o Encargado' });

const esquemaDocenteAlta = z.object({
  legajo: z
    .string({ error: 'Ingresá el legajo' })
    .regex(/^\d{1,6}$/, 'El legajo debe tener hasta 6 números'),
  nombre,
  apellido,
  email,
  password: z
    .string({ error: 'Ingresá la contraseña' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña puede tener hasta 72 caracteres'),
  tipoUsuario,
});

// En la edición la contraseña es opcional: vacía o ausente significa "no cambiarla".
// El legajo no está en el esquema, así que nunca se modifica.
const esquemaDocenteEdicion = z.object({
  nombre,
  apellido,
  email,
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña puede tener hasta 72 caracteres')
    .or(z.literal(''))
    .optional(),
  // Obligatoria solo cuando el usuario cambia su propia contraseña (lo controla el controller)
  passwordActual: z.string().max(72, 'La contraseña puede tener hasta 72 caracteres').optional(),
  tipoUsuario: tipoUsuario.optional(),
});

module.exports = { esquemaDocenteAlta, esquemaDocenteEdicion };
