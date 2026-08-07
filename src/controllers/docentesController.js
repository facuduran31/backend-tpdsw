const DocenteModel = require('../models/docentesModel');

class DocenteController {
  async getAllDocentes(req, res) {
    try {
      const docentes = await DocenteModel.getAllDocentes();
      res.json(docentes);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener los docentes' });
    }
  }

  async getDocenteByLegajo(req, res) {
    try {
      const [docente] = await DocenteModel.getDocenteByLegajo(req.params.id);
      if (!docente) {
        return res.status(404).json({ error: 'Docente no encontrado' });
      }
      res.json(docente);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener el docente' });
    }
  }

  async createDocente(req, res) {
    if (req.usuarioAutenticado.tipoUsuario !== 'Encargado') {
      return res.status(403).json({ error: 'No tiene permisos para crear usuarios' });
    }

    try {
      const resultado = await DocenteModel.createDocente(req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al crear el docente' });
    }
  }

  async updateDocente(req, res) {
    const { legajo, tipoUsuario } = req.usuarioAutenticado;
    const legajoObjetivo = req.params.id;

    if (tipoUsuario !== 'Encargado' && legajo !== legajoObjetivo) {
      return res.status(403).json({ error: 'No tiene permisos para modificar este usuario' });
    }

    const datos = { ...req.body };
    if (tipoUsuario !== 'Encargado') {
      delete datos.tipoUsuario;
    }

    try {
      const resultado = await DocenteModel.updateDocente(legajoObjetivo, datos);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar el docente' });
    }
  }

  async deleteDocente(req, res) {
    if (req.usuarioAutenticado.tipoUsuario !== 'Encargado') {
      return res.status(403).json({ error: 'No tiene permisos para eliminar usuarios' });
    }

    try {
      const resultado = await DocenteModel.deleteDocente(req.params.id);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar el docente' });
    }
  }
}

module.exports = new DocenteController();
