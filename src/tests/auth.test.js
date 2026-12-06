const jwt = require('jsonwebtoken');
const { verificarToken, soloEncargado } = require('../middlewares/auth');

// req, res y next falsos: res.status() devuelve el mismo res para poder encadenar .json()
function crearRes() {
  const res = { json: jest.fn() };
  res.status = jest.fn().mockReturnValue(res);
  return res;
}

function crearReq(authorization) {
  return { header: jest.fn().mockReturnValue(authorization) };
}

describe('verificarToken', () => {
  it('sin token responde 401', () => {
    const res = crearRes();
    const next = jest.fn();

    verificarToken(crearReq(undefined), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('con un token inválido responde 401', () => {
    const res = crearRes();
    const next = jest.fn();

    verificarToken(crearReq('Bearer token-roto'), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('con un token válido llama a next y deja el usuario en la request', () => {
    const token = jwt.sign({ legajo: '20001', tipoUsuario: 'Docente' }, process.env.JWT_SECRET);
    const req = crearReq(`Bearer ${token}`);
    const res = crearRes();
    const next = jest.fn();

    verificarToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.usuarioAutenticado.legajo).toBe('20001');
    expect(req.usuarioAutenticado.tipoUsuario).toBe('Docente');
  });
});

describe('soloEncargado', () => {
  it('a un Docente le responde 403', () => {
    const req = { usuarioAutenticado: { tipoUsuario: 'Docente' } };
    const res = crearRes();
    const next = jest.fn();

    soloEncargado(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('a un Encargado lo deja pasar', () => {
    const req = { usuarioAutenticado: { tipoUsuario: 'Encargado' } };
    const res = crearRes();
    const next = jest.fn();

    soloEncargado(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
