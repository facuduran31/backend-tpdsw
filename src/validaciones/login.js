const { z } = require('zod');

const esquemaLogin = z.object({
  email: z.string({ error: 'Ingresá tu email' }).min(1, 'Ingresá tu email'),
  password: z.string({ error: 'Ingresá tu contraseña' }).min(1, 'Ingresá tu contraseña'),
});

module.exports = { esquemaLogin };
