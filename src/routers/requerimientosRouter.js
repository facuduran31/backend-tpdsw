const express = require('express');
const router = express.Router();
const RequerimientosController = require('../controllers/requerimientosController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaRequerimiento, esquemaAtender } = require('../validaciones/requerimiento');

// Qué docente puede ver, editar o cancelar cada requerimiento lo controla el controller
router.get('/requerimientos', verificarToken, soloEncargado, RequerimientosController.getAllRequerimientos);
router.get('/requerimientos/docente/:legajo', verificarToken, RequerimientosController.getRequerimientoByIdDocente);
router.get('/requerimientos/:id', verificarToken, RequerimientosController.getRequerimientoById);
router.post('/requerimientos', verificarToken, validar(esquemaRequerimiento), RequerimientosController.createRequerimiento);
router.put('/requerimientos/:id', verificarToken, validar(esquemaRequerimiento), RequerimientosController.updateRequerimiento);
router.patch('/requerimientos/:id/atender', verificarToken, soloEncargado, validar(esquemaAtender), RequerimientosController.atenderRequerimiento);
router.patch('/requerimientos/:id/cancelar', verificarToken, RequerimientosController.cancelarRequerimiento);
router.delete('/requerimientos/:id', verificarToken, soloEncargado, RequerimientosController.deleteRequerimiento);

module.exports = router;
