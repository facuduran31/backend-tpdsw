jest.mock('../models/laboratoriosModel', () => ({
  getAllLaboratorios: jest.fn().mockResolvedValue([{ id: 1, nombre: 'Lab 1' }])
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../index');

describe('GET /api/laboratorios', () => {

  it('debe responder con status 200', async () => {
    const token = jwt.sign({ tipoUsuario: 'Encargado' }, process.env.JWT_SECRET);

    const response = await request(app)
      .get('/api/laboratorios')
      .set('Authorization', token)
      .expect(200);

    expect(response.body).toEqual([
      { id: 1, nombre: 'Lab 1' }
    ]);
  });

});