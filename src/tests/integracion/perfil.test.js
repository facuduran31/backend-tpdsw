// Cambio de la propia contraseña contra la base MySQL real del docker-compose (docker compose up -d db).
const request = require('supertest');
const app = require('../../../index');
const { db } = require('../../database/client');

const PASSWORD_DEMO = 'salademo2026';
let token;

// Datos del docente 2 de la semilla; la "contraseña nueva" es la misma, así la semilla queda igual
const perfil = { nombre: 'Carolina', apellido: 'Benítez', email: 'docente2@demo.com', password: PASSWORD_DEMO };

beforeAll(async () => {
  const respuesta = await request(app).post('/api/login').send({ email: perfil.email, password: PASSWORD_DEMO });
  token = respuesta.body.token;
});

afterAll(async () => {
  await db.$client.end();
});

function editarMiPerfil(datos) {
  return request(app).put('/api/docentes/20002').set('Authorization', `Bearer ${token}`).send(datos);
}

describe('Cambiar la propia contraseña', () => {
  it('sin la contraseña actual responde 400', async () => {
    const respuesta = await editarMiPerfil(perfil);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toBe('La contraseña actual no es correcta');
  });

  it('con una contraseña actual incorrecta responde 400', async () => {
    const respuesta = await editarMiPerfil({ ...perfil, passwordActual: 'otra-cualquiera' });

    expect(respuesta.status).toBe(400);
  });

  it('con la contraseña actual correcta la cambia (200)', async () => {
    const respuesta = await editarMiPerfil({ ...perfil, passwordActual: PASSWORD_DEMO });

    expect(respuesta.status).toBe(200);
  });

  it('editar nombre o email sin tocar la contraseña no pide la actual', async () => {
    const { password, ...sinPassword } = perfil;
    const respuesta = await editarMiPerfil(sinPassword);

    expect(respuesta.status).toBe(200);
  });
});
