const express = require('express');
const router = express.Router();
const ComputadorasController = require('../controllers/computadorasController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaComputadora } = require('../validaciones/computadora');

router.get('/computadoras', verificarToken, ComputadorasController.getAllComputadoras);
router.get('/computadoras/:id', verificarToken, ComputadorasController.getComputadoraById);
router.post('/computadoras', verificarToken, soloEncargado, validar(esquemaComputadora), ComputadorasController.createComputadora);
router.put('/computadoras/:id', verificarToken, soloEncargado, validar(esquemaComputadora), ComputadorasController.updateComputadora);
router.delete('/computadoras/:id', verificarToken, soloEncargado, ComputadorasController.deleteComputadora);

module.exports = router;
