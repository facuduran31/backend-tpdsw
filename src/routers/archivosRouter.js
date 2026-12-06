const express = require('express');
const router = express.Router();
const ArchivosController = require('../controllers/archivosController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { subirImagen } = require('../middlewares/subirImagen');

router.get('/archivos', verificarToken, soloEncargado, ArchivosController.getAllArchivos);
router.post('/archivos', verificarToken, soloEncargado, subirImagen.single('file'), ArchivosController.createArchivo);
router.delete('/archivos/:id', verificarToken, soloEncargado, ArchivosController.deleteArchivo);

module.exports = router;
