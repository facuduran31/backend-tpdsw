// Prueba el flujo completo contra la base MySQL real del docker-compose (docker compose up -d db).
const request = require('supertest');
const app = require('../../../index');
const { db } = require('../../database/client');

let tokenDocente;
let tokenEncargado;
let idRequerimiento;

async function login(email) {
  const respuesta = await request(app).post('/api/login').send({ email, password: 'salademo2026' });
  expect(respuesta.status).toBe(200);
  return respuesta.body.token;
}

afterAll(async () => {
  // Limpieza: el encargado borra el requerimiento creado por el test
  if (idRequerimiento) {
    await request(app)
      .delete(`/api/requerimientos/${idRequerimiento}`)
      .set('Authorization', `Bearer ${tokenEncargado}`);
  }
  await db.$client.end();
});

describe('Flujo de un requerimiento', () => {
  it('el docente inicia sesión y registra un requerimiento', async () => {
    tokenDocente = await login('docente@demo.com');

    const respuesta = await request(app)
      .post('/api/requerimientos')
      .set('Authorization', `Bearer ${tokenDocente}`)
      .send({
        tipoRequerimiento: 'Reserva de laboratorio',
        estado: 'Atendido', // el servidor tiene que ignorarlo
        materia: 'Desarrollo de Software',
        tipoReserva: 'Por fecha',
        fechaInicio: '2027-05-10',
        fechaFin: '2027-05-10',
        horaInicio: '18:00',
        horaFin: '20:00',
        hdmi: true,
      });

    expect(respuesta.status).toBe(201);
    idRequerimiento = respuesta.body.id;
    expect(idRequerimiento).toBeDefined();
  });

  it('el encargado lo ve en el listado de pendientes', async () => {
    tokenEncargado = await login('encargado@demo.com');

    const respuesta = await request(app)
      .get('/api/requerimientos?estado=Pendiente')
      .set('Authorization', `Bearer ${tokenEncargado}`);

    expect(respuesta.status).toBe(200);
    const creado = respuesta.body.find((r) => r.idRequerimiento === idRequerimiento);
    expect(creado).toBeDefined();
    expect(creado.estado).toBe('Pendiente');
    expect(creado.nombreDocente).toBe('Martín');
    expect(creado.fechaInicio).toBe('2027-05-10');
  });

  it('el encargado lo atiende asignando un laboratorio', async () => {
    const respuesta = await request(app)
      .patch(`/api/requerimientos/${idRequerimiento}/atender`)
      .set('Authorization', `Bearer ${tokenEncargado}`)
      .send({ estado: 'Atendido', idLaboratorio: 1, comentarioEncargado: 'Reservado' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.requerimiento.estado).toBe('Atendido');
    expect(respuesta.body.mailEnviado).toBe(false);
  });

  it('el detalle muestra el estado Atendido y el laboratorio', async () => {
    const respuesta = await request(app)
      .get(`/api/requerimientos/${idRequerimiento}`)
      .set('Authorization', `Bearer ${tokenDocente}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe('Atendido');
    expect(respuesta.body.laboratorio).toEqual({ idLaboratorio: 1, nombreLaboratorio: 'Lenguajes I' });
    expect(respuesta.body.docente.legajo).toBe('20001');
  });

  it('un requerimiento atendido no se puede borrar: queda como historial (409)', async () => {
    const respuesta = await request(app)
      .delete(`/api/requerimientos/${idRequerimiento}`)
      .set('Authorization', `Bearer ${tokenEncargado}`);

    expect(respuesta.status).toBe(409);
  });

  it('el docente lo cancela (así la limpieza del final lo puede borrar)', async () => {
    const respuesta = await request(app)
      .patch(`/api/requerimientos/${idRequerimiento}/cancelar`)
      .set('Authorization', `Bearer ${tokenDocente}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe('Cancelado');
  });

  it('un docente no puede crear laboratorios (403)', async () => {
    const respuesta = await request(app)
      .post('/api/laboratorios')
      .set('Authorization', `Bearer ${tokenDocente}`)
      .send({ nombreLaboratorio: 'Intruso' });

    expect(respuesta.status).toBe(403);
  });
});
