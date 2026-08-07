const express = require('express');
const router = express.Router();
const LaboratoriosController = require('../controllers/laboratoriosController');
const { verificarToken } = require('../routers/loginRouter');

// Definir rutas
router.get('/laboratorios', verificarToken, LaboratoriosController.getAllLaboratorios);
router.get('/laboratorios/:id', verificarToken, LaboratoriosController.getLaboratorioById);
router.get('/laboratorios/:id/computadoras', verificarToken, LaboratoriosController.getComputadorasByLaboratorioId);
router.post('/laboratorios', verificarToken, LaboratoriosController.createLaboratorio);
router.put('/laboratorios/:id', verificarToken, LaboratoriosController.updateLaboratorio);
router.delete('/laboratorios/:id', verificarToken, LaboratoriosController.deleteLaboratorio);

module.exports = router;
