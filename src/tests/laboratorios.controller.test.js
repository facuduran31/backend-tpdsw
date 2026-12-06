const LaboratorioController = require('../controllers/laboratoriosController');
const LaboratorioModel = require('../models/laboratoriosModel');

jest.mock('../models/laboratoriosModel');

describe('LaboratorioController - getAllLaboratorios', () => {
  it('devuelve la lista de laboratorios', async () => {
    const laboratorios = [
      { idLaboratorio: 1, nombreLaboratorio: 'Lenguajes I' },
      { idLaboratorio: 2, nombreLaboratorio: 'Lenguajes II' },
    ];
    LaboratorioModel.getAllLaboratorios.mockResolvedValue(laboratorios);

    const req = {};
    const res = { json: jest.fn() };
    const next = jest.fn();

    await LaboratorioController.getAllLaboratorios(req, res, next);

    expect(res.json).toHaveBeenCalledWith(laboratorios);
    expect(next).not.toHaveBeenCalled();
  });

  it('pasa el error a next si falla la base', async () => {
    const error = new Error('base caída');
    LaboratorioModel.getAllLaboratorios.mockRejectedValue(error);

    const res = { json: jest.fn() };
    const next = jest.fn();

    await LaboratorioController.getAllLaboratorios({}, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.json).not.toHaveBeenCalled();
  });
});
