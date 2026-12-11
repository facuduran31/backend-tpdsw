const ComputadoraModel = require('../models/computadorasModel');
const LaboratorioModel = require('../models/laboratoriosModel');
const { borrarImagenSiNoSeUsa } = require('../services/imagenes');

class ComputadoraController {
  async getAllComputadoras(req, res, next) {
    try {
      const computadoras = await ComputadoraModel.getAllComputadoras();
      res.json(computadoras);
    } catch (err) {
      next(err);
    }
  }

  async getComputadoraById(req, res, next) {
    try {
      const [computadora] = await ComputadoraModel.getComputadoraById(req.params.id);
      if (!computadora) {
        return res.status(404).json({ mensaje: 'Computadora no encontrada' });
      }
      res.json(computadora);
    } catch (err) {
      next(err);
    }
  }

  async createComputadora(req, res, next) {
    try {
      const [laboratorio] = await LaboratorioModel.getLaboratorioById(req.body.laboratorioIdLaboratorio);
      if (!laboratorio) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      const id = await ComputadoraModel.createComputadora(req.body);
      res.status(201).json({ id });
    } catch (err) {
      next(err);
    }
  }

  async updateComputadora(req, res, next) {
    try {
      const [existente] = await ComputadoraModel.getComputadoraById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Computadora no encontrada' });
      }
      const [laboratorio] = await LaboratorioModel.getLaboratorioById(req.body.laboratorioIdLaboratorio);
      if (!laboratorio) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      await ComputadoraModel.updateComputadora(req.params.id, req.body);
      // Si se le puso otra imagen, la anterior se borra (si ninguna otra computadora la usa)
      if (existente.imagen !== req.body.imagen) {
        await borrarImagenSiNoSeUsa(existente.imagen);
      }
      const [actualizada] = await ComputadoraModel.getComputadoraById(req.params.id);
      res.json(actualizada);
    } catch (err) {
      next(err);
    }
  }

  async deleteComputadora(req, res, next) {
    try {
      const [existente] = await ComputadoraModel.getComputadoraById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Computadora no encontrada' });
      }
      await ComputadoraModel.deleteComputadora(req.params.id);
      await borrarImagenSiNoSeUsa(existente.imagen);
      res.json({ mensaje: 'Computadora eliminada' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ComputadoraController();
