const fs = require('fs/promises');
const ArchivoModel = require('../models/archivosModel');
const { esImagenReal } = require('../middlewares/subirImagen');
const { borrarDelDisco } = require('../services/imagenes');

class ArchivoController {
  async getAllArchivos(req, res, next) {
    try {
      const archivos = await ArchivoModel.getAllArchivos();
      res.json(archivos);
    } catch (err) {
      next(err);
    }
  }

  // multer ya guardó el archivo en disco; acá se registra en la base
  async createArchivo(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ mensaje: 'Elegí una imagen para subir' });
      }
      // Si el contenido no es una imagen de verdad (aunque diga serlo), se borra y no se registra
      if (!(await esImagenReal(req.file.path))) {
        await fs.unlink(req.file.path);
        return res.status(400).json({ mensaje: 'El archivo no es una imagen JPG, PNG o WebP válida' });
      }
      const imagen = 'uploads/' + req.file.filename;
      const id = await ArchivoModel.createArchivo({ nombre: req.file.filename, imagen });
      res.status(201).json({ id, imagen });
    } catch (err) {
      next(err);
    }
  }

  async deleteArchivo(req, res, next) {
    try {
      const [archivo] = await ArchivoModel.getArchivoById(req.params.id);
      if (!archivo) {
        return res.status(404).json({ mensaje: 'Archivo no encontrado' });
      }

      // Una imagen que todavía usa alguna computadora no se borra: quedaría rota en esa computadora
      const usos = await ArchivoModel.getComputadorasQueUsan(archivo.imagen);
      if (usos.length > 0) {
        return res.status(409).json({
          mensaje: `La imagen la usa(n) ${usos.length} computadora(s): cambiales la imagen antes de borrarla`,
        });
      }

      await ArchivoModel.deleteArchivo(req.params.id);
      await borrarDelDisco(archivo.imagen);
      res.json({ mensaje: 'Archivo eliminado' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ArchivoController();
