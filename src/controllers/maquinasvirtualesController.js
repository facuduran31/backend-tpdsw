const MaquinaVirtualModel = require('../models/maquinasvirtualesModel');

class MaquinavirtualController {
  async getAllMaquinasvirtuales(req, res, next) {
    try {
      const maquinasvirtuales = await MaquinaVirtualModel.getAllMaquinasvirtuales();
      res.json(maquinasvirtuales);
    } catch (err) {
      next(err);
    }
  }

  async getMaquinavirtualById(req, res, next) {
    try {
      const [maquinavirtual] = await MaquinaVirtualModel.getMaquinavirtualById(req.params.id);
      if (!maquinavirtual) {
        return res.status(404).json({ mensaje: 'Máquina virtual no encontrada' });
      }
      res.json(maquinavirtual);
    } catch (err) {
      next(err);
    }
  }

  async createMaquinavirtual(req, res, next) {
    try {
      const id = await MaquinaVirtualModel.createMaquinavirtual(req.body);
      res.status(201).json({ id });
    } catch (err) {
      next(err);
    }
  }

  async updateMaquinavirtual(req, res, next) {
    try {
      const [existente] = await MaquinaVirtualModel.getMaquinavirtualById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Máquina virtual no encontrada' });
      }
      await MaquinaVirtualModel.updateMaquinavirtual(req.params.id, req.body);
      const [actualizada] = await MaquinaVirtualModel.getMaquinavirtualById(req.params.id);
      res.json(actualizada);
    } catch (err) {
      next(err);
    }
  }

  async deleteMaquinavirtual(req, res, next) {
    try {
      const [existente] = await MaquinaVirtualModel.getMaquinavirtualById(req.params.id);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Máquina virtual no encontrada' });
      }
      await MaquinaVirtualModel.deleteMaquinavirtual(req.params.id);
      res.json({ mensaje: 'Máquina virtual eliminada' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new MaquinavirtualController();
