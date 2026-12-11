const DocenteModel = require('../models/docentesModel');

class DocenteController {
  async getAllDocentes(req, res, next) {
    try {
      const docentes = await DocenteModel.getAllDocentes();
      res.json(docentes);
    } catch (err) {
      next(err);
    }
  }

  async getDocenteByLegajo(req, res, next) {
    try {
      const { legajo, tipoUsuario } = req.usuarioAutenticado;
      if (tipoUsuario !== 'Encargado' && legajo !== req.params.legajo) {
        return res.status(403).json({ mensaje: 'No tenés permiso para ver este usuario' });
      }

      const [docente] = await DocenteModel.getDocenteByLegajo(req.params.legajo);
      if (!docente) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }
      res.json(docente);
    } catch (err) {
      next(err);
    }
  }

  async createDocente(req, res, next) {
    try {
      const [mismoLegajo] = await DocenteModel.getDocenteByLegajo(req.body.legajo);
      if (mismoLegajo) {
        return res.status(409).json({ mensaje: 'Ya existe un usuario con ese legajo' });
      }
      const [mismoEmail] = await DocenteModel.getByEmail(req.body.email);
      if (mismoEmail) {
        return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' });
      }

      await DocenteModel.createDocente(req.body);
      res.status(201).json({ legajo: req.body.legajo });
    } catch (err) {
      next(err);
    }
  }

  async updateDocente(req, res, next) {
    try {
      const { legajo, tipoUsuario } = req.usuarioAutenticado;
      const legajoObjetivo = req.params.legajo;

      if (tipoUsuario !== 'Encargado' && legajo !== legajoObjetivo) {
        return res.status(403).json({ mensaje: 'No tenés permiso para modificar este usuario' });
      }

      const [existente] = await DocenteModel.getDocenteByLegajo(legajoObjetivo);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }

      // Quien cambia su propia contraseña tiene que confirmar la actual:
      // así una sesión que quedó abierta en una PC del laboratorio no alcanza para adueñarse de la cuenta
      if (legajo === legajoObjetivo && req.body.password) {
        const actualCorrecta =
          req.body.passwordActual && (await DocenteModel.passwordEsCorrecta(legajo, req.body.passwordActual));
        if (!actualCorrecta) {
          return res.status(400).json({ mensaje: 'La contraseña actual no es correcta' });
        }
      }

      const [mismoEmail] = await DocenteModel.getByEmail(req.body.email);
      if (mismoEmail && mismoEmail.legajo !== legajoObjetivo) {
        return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' });
      }

      // Solo el Encargado puede cambiar el tipo de usuario
      const datos = { ...req.body };
      if (tipoUsuario !== 'Encargado') {
        delete datos.tipoUsuario;
      }

      await DocenteModel.updateDocente(legajoObjetivo, datos);
      const [actualizado] = await DocenteModel.getDocenteByLegajo(legajoObjetivo);
      res.json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async deleteDocente(req, res, next) {
    try {
      const legajoObjetivo = req.params.legajo;

      const [existente] = await DocenteModel.getDocenteByLegajo(legajoObjetivo);
      if (!existente) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }
      if (legajoObjetivo === req.usuarioAutenticado.legajo) {
        return res.status(409).json({ mensaje: 'No podés eliminar tu propio usuario' });
      }
      if (await DocenteModel.tieneRequerimientos(legajoObjetivo)) {
        return res.status(409).json({ mensaje: 'El usuario tiene requerimientos cargados y no se puede eliminar' });
      }

      await DocenteModel.deleteDocente(legajoObjetivo);
      res.json({ mensaje: 'Usuario eliminado' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new DocenteController();
