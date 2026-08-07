const RequerimientoModel = require('../models/requerimientosModel');
const DocenteModel = require('../models/docentesModel');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.frro.utn.edu.ar',
  port: 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

async function notificarCambioDeEstado(requerimientoViejo, requerimientoNuevo) {
  const [docente] = await DocenteModel.getDocenteByLegajo(requerimientoViejo.legajoDocente);

  if (!docente || !docente.email) {
    return false;
  }

  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: docente.email,
      subject: 'Actualización de requerimiento',
      html: `
        <h3>Tu requerimiento fue actualizado</h3>
        <p><b>Estado anterior:</b> ${requerimientoViejo.estado}</p>
        <p><b>Nuevo estado:</b> ${requerimientoNuevo.estado}</p>
        <p><b>Comentario:</b> ${requerimientoNuevo.comentarioEncargado || 'Sin comentario'}</p>
      `,
    });
    return true;
  } catch (e) {
    console.error('Error enviando mail:', e);
    return false;
  }
}

class RequerimientoController {
  async getAllRequerimientos(req, res) {
    try {
      const requerimientos = await RequerimientoModel.getAllRequerimientos();
      res.json(requerimientos);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener los requerimientos' });
    }
  }

  async getRequerimientoById(req, res) {
    try {
      const [requerimiento] = await RequerimientoModel.getRequerimientoById(req.params.id);
      if (!requerimiento) {
        return res.status(404).json({ error: 'Requerimiento no encontrado' });
      }
      res.json(requerimiento);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener el requerimiento' });
    }
  }

  async getRequerimientoByIdDocente(req, res) {
    try {
      const requerimientos = await RequerimientoModel.getRequerimientoByIdDocente(req.params.id);
      res.json(requerimientos);
    } catch (err) {
      res.status(500).json({ error: 'Error al obtener el requerimiento' });
    }
  }

  async createRequerimiento(req, res) {
    try {
      const resultado = await RequerimientoModel.createRequerimiento(req.body);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al crear el requerimiento' });
    }
  }

  async updateRequerimiento(req, res) {
    const id = req.params.id;
    const requerimientoNuevo = req.body;
    requerimientoNuevo.fechaInicio = new Date(requerimientoNuevo.fechaInicio);
    requerimientoNuevo.fechaFin = new Date(requerimientoNuevo.fechaFin);

    try {
      const [requerimientoViejo] = await RequerimientoModel.getRequerimientoById(id);
      if (!requerimientoViejo) {
        return res.status(404).json({ error: 'Requerimiento no encontrado' });
      }

      const actualizado = await RequerimientoModel.updateRequerimiento(id, requerimientoNuevo);

      if (requerimientoViejo.estado === requerimientoNuevo.estado) {
        return res.json({ requerimiento: actualizado, mailEnviado: false });
      }

      const mailEnviado = await notificarCambioDeEstado(requerimientoViejo, requerimientoNuevo);
      res.json({ requerimiento: actualizado, mailEnviado });
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar el requerimiento' });
    }
  }

  async deleteRequerimiento(req, res) {
    try {
      const resultado = await RequerimientoModel.deleteRequerimiento(req.params.id);
      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar el requerimiento' });
    }
  }
}

module.exports = new RequerimientoController();
