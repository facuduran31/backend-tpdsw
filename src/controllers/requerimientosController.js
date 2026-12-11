const RequerimientoModel = require('../models/requerimientosModel');
const LaboratorioModel = require('../models/laboratoriosModel');
const { enviarMailCambioDeEstado } = require('../services/mail');
const { estados } = require('../validaciones/requerimiento');

// Arma la respuesta de un requerimiento con el docente y el laboratorio anidados
function conDetalle(fila) {
  const { nombreDocente, apellidoDocente, emailDocente, nombreLaboratorio, ...requerimiento } = fila;
  return {
    ...requerimiento,
    docente: {
      legajo: fila.legajoDocente,
      nombre: nombreDocente,
      apellido: apellidoDocente,
      email: emailDocente,
    },
    laboratorio: fila.idLaboratorio ? { idLaboratorio: fila.idLaboratorio, nombreLaboratorio } : null,
  };
}

// Convierte ?estado=Pendiente,Atendido en una lista. Devuelve null si hay un estado que no existe.
function leerEstados(query) {
  if (!query.estado) {
    return [];
  }
  const lista = String(query.estado).split(',').map((estado) => estado.trim());
  return lista.every((estado) => estados.includes(estado)) ? lista : null;
}

class RequerimientoController {
  async getAllRequerimientos(req, res, next) {
    try {
      const lista = leerEstados(req.query);
      if (!lista) {
        return res.status(400).json({ mensaje: 'El estado debe ser Pendiente, Atendido, Finalizado o Cancelado' });
      }
      const requerimientos = await RequerimientoModel.getRequerimientos({ estados: lista });
      res.json(requerimientos);
    } catch (err) {
      next(err);
    }
  }

  async getRequerimientoByIdDocente(req, res, next) {
    try {
      const { legajo, tipoUsuario } = req.usuarioAutenticado;
      if (tipoUsuario !== 'Encargado' && legajo !== req.params.legajo) {
        return res.status(403).json({ mensaje: 'No tenés permiso para ver estos requerimientos' });
      }
      const lista = leerEstados(req.query);
      if (!lista) {
        return res.status(400).json({ mensaje: 'El estado debe ser Pendiente, Atendido, Finalizado o Cancelado' });
      }
      const requerimientos = await RequerimientoModel.getRequerimientos({
        estados: lista,
        legajoDocente: req.params.legajo,
      });
      res.json(requerimientos);
    } catch (err) {
      next(err);
    }
  }

  async getRequerimientoById(req, res, next) {
    try {
      const { legajo, tipoUsuario } = req.usuarioAutenticado;
      const [fila] = await RequerimientoModel.getRequerimientoById(req.params.id);
      if (!fila) {
        return res.status(404).json({ mensaje: 'Requerimiento no encontrado' });
      }
      if (tipoUsuario !== 'Encargado' && legajo !== fila.legajoDocente) {
        return res.status(403).json({ mensaje: 'No tenés permiso para ver este requerimiento' });
      }
      res.json(conDetalle(fila));
    } catch (err) {
      next(err);
    }
  }

  // CU Registrar requerimiento: lo crea un docente, siempre Pendiente y a su nombre
  async createRequerimiento(req, res, next) {
    try {
      const { legajo, tipoUsuario } = req.usuarioAutenticado;
      if (tipoUsuario !== 'Docente') {
        return res.status(403).json({ mensaje: 'Solo un docente puede registrar requerimientos' });
      }
      const id = await RequerimientoModel.createRequerimiento(req.body, legajo);
      res.status(201).json({ id });
    } catch (err) {
      next(err);
    }
  }

  // El docente dueño edita su requerimiento mientras esté Pendiente
  async updateRequerimiento(req, res, next) {
    try {
      const { legajo } = req.usuarioAutenticado;
      const id = req.params.id;

      const [fila] = await RequerimientoModel.getRequerimientoById(id);
      if (!fila) {
        return res.status(404).json({ mensaje: 'Requerimiento no encontrado' });
      }
      if (legajo !== fila.legajoDocente) {
        return res.status(403).json({ mensaje: 'Solo el docente que lo cargó puede editar el requerimiento' });
      }
      if (fila.estado !== 'Pendiente') {
        return res.status(409).json({ mensaje: 'Solo se puede editar un requerimiento pendiente' });
      }

      await RequerimientoModel.updateRequerimiento(id, req.body);
      const [actualizado] = await RequerimientoModel.getRequerimientoById(id);
      res.json(conDetalle(actualizado));
    } catch (err) {
      next(err);
    }
  }

  // CU Atender requerimiento: el encargado lo pasa a Atendido o Finalizado
  async atenderRequerimiento(req, res, next) {
    try {
      const id = req.params.id;
      const { estado, comentarioEncargado, idLaboratorio } = req.body;

      const [viejo] = await RequerimientoModel.getRequerimientoById(id);
      if (!viejo) {
        return res.status(404).json({ mensaje: 'Requerimiento no encontrado' });
      }
      if (viejo.estado === 'Cancelado' || viejo.estado === 'Finalizado') {
        return res.status(409).json({ mensaje: `No se puede atender un requerimiento ${viejo.estado.toLowerCase()}` });
      }
      if (idLaboratorio) {
        const [laboratorio] = await LaboratorioModel.getLaboratorioById(idLaboratorio);
        if (!laboratorio) {
          return res.status(404).json({ mensaje: 'Laboratorio no encontrado' });
        }
      }

      // Lo que no se manda se queda como estaba
      await RequerimientoModel.atenderRequerimiento(id, {
        estado,
        comentarioEncargado: comentarioEncargado ?? viejo.comentarioEncargado,
        idLaboratorio: idLaboratorio ?? viejo.idLaboratorio,
        legajoEncargado: req.usuarioAutenticado.legajo,
      });
      const [actualizado] = await RequerimientoModel.getRequerimientoById(id);

      // Solo se avisa por mail si el estado cambió
      let mailEnviado = false;
      if (viejo.estado !== estado && viejo.emailDocente) {
        mailEnviado = await enviarMailCambioDeEstado({
          para: viejo.emailDocente,
          estadoAnterior: viejo.estado,
          estadoNuevo: estado,
          comentario: actualizado.comentarioEncargado,
        });
      }

      res.json({ requerimiento: conDetalle(actualizado), mailEnviado });
    } catch (err) {
      next(err);
    }
  }

  // CU Cancelar requerimiento: el docente dueño, solo si está Pendiente o Atendido
  async cancelarRequerimiento(req, res, next) {
    try {
      const id = req.params.id;

      const [fila] = await RequerimientoModel.getRequerimientoById(id);
      if (!fila) {
        return res.status(404).json({ mensaje: 'Requerimiento no encontrado' });
      }
      if (req.usuarioAutenticado.legajo !== fila.legajoDocente) {
        return res.status(403).json({ mensaje: 'Solo el docente que lo cargó puede cancelar el requerimiento' });
      }
      if (fila.estado !== 'Pendiente' && fila.estado !== 'Atendido') {
        return res.status(409).json({ mensaje: 'Solo se puede cancelar un requerimiento pendiente o atendido' });
      }

      await RequerimientoModel.cambiarEstado(id, 'Cancelado');
      const [actualizado] = await RequerimientoModel.getRequerimientoById(id);
      res.json(conDetalle(actualizado));
    } catch (err) {
      next(err);
    }
  }

  // Solo se borran los que no tienen valor histórico: los atendidos y finalizados quedan registrados
  async deleteRequerimiento(req, res, next) {
    try {
      const [fila] = await RequerimientoModel.getRequerimientoById(req.params.id);
      if (!fila) {
        return res.status(404).json({ mensaje: 'Requerimiento no encontrado' });
      }
      if (fila.estado !== 'Pendiente' && fila.estado !== 'Cancelado') {
        return res.status(409).json({
          mensaje: 'Solo se puede eliminar un requerimiento pendiente o cancelado: los atendidos y finalizados quedan como historial',
        });
      }
      await RequerimientoModel.deleteRequerimiento(req.params.id);
      res.json({ mensaje: 'Requerimiento eliminado' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RequerimientoController();
