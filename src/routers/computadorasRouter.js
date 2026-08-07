const express = require('express');
const router = express.Router();
const ComputadorasController = require('../controllers/computadorasController');
const { verificarToken } = require('../routers/loginRouter');

// Definir rutas
router.get('/computadoras', verificarToken, ComputadorasController.getAllComputadoras);
router.get('/computadoras/:id', verificarToken, ComputadorasController.getComputadoraById);
router.post('/computadoras', verificarToken, ComputadorasController.createComputadora);
router.put('/computadoras/:id', verificarToken, ComputadorasController.updateComputadora);
router.delete('/computadoras/:id', verificarToken, ComputadorasController.deleteComputadora);

module.exports = router;
