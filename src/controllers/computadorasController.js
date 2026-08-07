const ComputadoraModel = require('../models/computadorasModel');

class ComputadoraController {
  async getAllComputadoras(req, res) {
    try {
      const computadoras = await ComputadoraModel.getAllComputadoras();
      res.json(computadoras);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener las computadoras' });
    }
  }

  async getComputadoraById(req, res) {
    try {
      const [computadora] = await ComputadoraModel.getComputadoraById(req.params.id);
      if (!computadora) {
        return res.status(404).json({ error: 'Computadora no encontrada' });
      }
      res.json(computadora);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener la computadora' });
    }
  }

  async createComputadora(req, res) {
    try {
      const resultado = await ComputadoraModel.createComputadora(req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al crear la computadora' });
    }
  }

  async updateComputadora(req, res) {
    try {
      const resultado = await ComputadoraModel.updateComputadora(req.params.id, req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar la computadora' });
    }
  }

  async deleteComputadora(req, res) {
    try {
      const resultado = await ComputadoraModel.deleteComputadora(req.params.id);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar la computadora' });
    }
  }
}

module.exports = new ComputadoraController();
