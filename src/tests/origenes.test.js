const { origenesPermitidos } = require('../config/origenes');

describe('origenesPermitidos', () => {
  it('usa los orígenes de CORS_ORIGIN, separados por coma', () => {
    const origenes = origenesPermitidos({ CORS_ORIGIN: 'https://a.com,https://b.com' });

    expect(origenes).toEqual(['https://a.com', 'https://b.com']);
  });

  it('en producción, sin CORS_ORIGIN, la API no arranca', () => {
    expect(() => origenesPermitidos({ NODE_ENV: 'production' })).toThrow(/Falta CORS_ORIGIN/);
  });

  it('en desarrollo, sin CORS_ORIGIN, usa el front local', () => {
    expect(origenesPermitidos({ NODE_ENV: 'development' })).toEqual(['http://localhost:4280']);
  });
});
