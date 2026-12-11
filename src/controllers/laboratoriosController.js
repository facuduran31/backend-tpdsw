const LaboratorioModel = require('../models/laboratoriosModel');
const { borrarImagenSiNoSeUsa } = require('../services/imagenes');

class LaboratorioController {
  async getAllLaboratorios(req, res, next) {
    try {
      const laboratorios = await LaboratorioModel.getAllLaboratorios();
      res.json(laboratorios);
    } catch (err) {
      next(err);
    }
  }

  async getLaboratorioById(req, res, next) {
    try {
      const [laboratorio] = await LaboratorioModel.getLaboratorioById(req.params.id);
      if (!laboratorio) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      res.json(laboratorio);
    } catch (err) {
      next(err);
    }
  }

  async getComputadorasByLaboratorioId(req, res, next) {
    try {
      const [laboratorio] = await LaboratorioModel.getLaboratorioById(req.params.id);
      if (!laboratorio) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      const computadoras = await LaboratorioModel.getComputadorasByLaboratorioId(req.params.id);
      res.json(computadoras);
    } catch (err) {
      next(err);
    }
  }

  async createLaboratorio(req, res, next) {
    try {
      const id = await LaboratorioModel.createLaboratorio(req.body);
      res.status(201).json({ id });
    } catch (err) {
      next(err);
    }
  }

  async updateLaboratorio(req, res, next) {
    try {
      const [existente] = await LaboratorioModel.getLaboratorioById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      await LaboratorioModel.updateLaboratorio(req.params.id, req.body);
      const [actualizado] = await LaboratorioModel.getLaboratorioById(req.params.id);
      res.json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async deleteLaboratorio(req, res, next) {
    try {
      const [existente] = await LaboratorioModel.getLaboratorioById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
      }
      // Las computadoras se borran en cascada con el laboratorio: antes se anotan sus imágenes
      const computadoras = await LaboratorioModel.getComputadorasByLaboratorioId(req.params.id);
      await LaboratorioModel.deleteLaboratorio(req.params.id);
      for (const computadora of computadoras) {
        await borrarImagenSiNoSeUsa(computadora.imagen);
      }
      res.json({ mensaje: 'Laboratorio eliminado' });
    } catch (err) {
      // Un laboratorio que tiene requerimientos asignados no se puede borrar
      if (err.cause && err.cause.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ mensaje: 'El laboratorio tiene requerimientos asignados y no se puede eliminar' });
      }
      next(err);
    }
  }
}

module.exports = new LaboratorioController();
