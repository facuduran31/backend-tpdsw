// Orígenes del front que pueden llamar a la API (CORS), separados por coma en CORS_ORIGIN.
// En producción la variable es obligatoria: si falta, la API no arranca. Es mejor un error claro
// al iniciar que un front publicado que falla con errores de CORS difíciles de diagnosticar.
// El localhost por defecto queda solo para desarrollo.
function origenesPermitidos(env = process.env) {
  if (env.CORS_ORIGIN) {
    return env.CORS_ORIGIN.split(',');
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('Falta CORS_ORIGIN en el .env: en producción es obligatoria (ej.: https://tpdsw.duransystems.com)');
  }
  return ['http://localhost:4280'];
}

module.exports = { origenesPermitidos };
