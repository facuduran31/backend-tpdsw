const express = require('express');
const router = express.Router();
const LaboratoriosController = require('../controllers/laboratoriosController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaLaboratorio } = require('../validaciones/laboratorio');

router.get('/laboratorios', verificarToken, LaboratoriosController.getAllLaboratorios);
router.get('/laboratorios/:id', verificarToken, LaboratoriosController.getLaboratorioById);
router.get('/laboratorios/:id/computadoras', verificarToken, LaboratoriosController.getComputadorasByLaboratorioId);
router.post('/laboratorios', verificarToken, soloEncargado, validar(esquemaLaboratorio), LaboratoriosController.createLaboratorio);
router.put('/laboratorios/:id', verificarToken, soloEncargado, validar(esquemaLaboratorio), LaboratoriosController.updateLaboratorio);
router.delete('/laboratorios/:id', verificarToken, soloEncargado, LaboratoriosController.deleteLaboratorio);

module.exports = router;
