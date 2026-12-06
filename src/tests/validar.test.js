const { validar } = require('../middlewares/validar');
const { esquemaLaboratorio } = require('../validaciones/laboratorio');

function crearRes() {
  const res = { json: jest.fn() };
  res.status = jest.fn().mockReturnValue(res);
  return res;
}

describe('validar', () => {
  it('con un body inválido responde 400 con los errores por campo', () => {
    const req = { body: {} };
    const res = crearRes();
    const next = jest.fn();

    validar(esquemaLaboratorio)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    const respuesta = res.json.mock.calls[0][0];
    expect(respuesta.mensaje).toBe('Datos inválidos');
    expect(respuesta.errores[0].campo).toBe('nombreLaboratorio');
    expect(next).not.toHaveBeenCalled();
  });

  it('con un body válido llama a next y descarta los campos desconocidos', () => {
    const req = { body: { nombreLaboratorio: 'Redes', otroCampo: 'x' } };
    const res = crearRes();
    const next = jest.fn();

    validar(esquemaLaboratorio)(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.body).toEqual({ nombreLaboratorio: 'Redes' });
  });
});
