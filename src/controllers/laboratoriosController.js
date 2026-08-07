const LaboratorioModel = require('../models/laboratoriosModel');

class LaboratorioController {
  async getAllLaboratorios(req, res) {
    try {
      const laboratorios = await LaboratorioModel.getAllLaboratorios();
      res.json(laboratorios);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener los laboratorios' });
    }
  }

  async getLaboratorioById(req, res) {
    try {
      const [laboratorio] = await LaboratorioModel.getLaboratorioById(req.params.id);
      if (!laboratorio) {
        return res.status(404).json({ error: 'Laboratorio no encontrado' });
      }
      res.json(laboratorio);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener el laboratorio' });
    }
  }

  async getComputadorasByLaboratorioId(req, res) {
    try {
      const computadoras = await LaboratorioModel.getComputadorasByLaboratorioId(req.params.id);
      res.json(computadoras);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener las computadoras' });
    }
  }

  async createLaboratorio(req, res) {
    try {
      const resultado = await LaboratorioModel.createLaboratorio(req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al crear el laboratorio' });
    }
  }

  async updateLaboratorio(req, res) {
    try {
      const resultado = await LaboratorioModel.updateLaboratorio(req.params.id, req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar el laboratorio' });
    }
  }

  async deleteLaboratorio(req, res) {
    try {
      const resultado = await LaboratorioModel.deleteLaboratorio(req.params.id);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar el laboratorio' });
    }
  }
}

module.exports = new LaboratorioController();
