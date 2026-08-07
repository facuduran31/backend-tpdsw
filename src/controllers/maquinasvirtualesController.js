const MaquinaVirtualModel = require('../models/maquinasvirtualesModel');

class MaquinavirtualController {
  async getAllMaquinasvirtuales(req, res) {
    try {
      const maquinasvirtuales = await MaquinaVirtualModel.getAllMaquinasvirtuales();
      res.json(maquinasvirtuales);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener las maquinas virtuales' });
    }
  }

  async getMaquinavirtualById(req, res) {
    try {
      const [maquinavirtual] = await MaquinaVirtualModel.getMaquinavirtualById(req.params.id);
      if (!maquinavirtual) {
        return res.status(404).json({ error: 'Maquina virtual no encontrada' });
      }
      res.json(maquinavirtual);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener la maquina virtual' });
    }
  }

  async createMaquinavirtual(req, res) {
    try {
      const resultado = await MaquinaVirtualModel.createMaquinavirtual(req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al crear la maquina virtual' });
    }
  }

  async updateMaquinavirtual(req, res) {
    try {
      const resultado = await MaquinaVirtualModel.updateMaquinavirtual(req.params.id, req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar la maquina virtual' });
    }
  }

  async deleteMaquinavirtual(req, res) {
    try {
      const resultado = await MaquinaVirtualModel.deleteMaquinavirtual(req.params.id);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar la maquina virtual' });
    }
  }
}

module.exports = new MaquinavirtualController();
