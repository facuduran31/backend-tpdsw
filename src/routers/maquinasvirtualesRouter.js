const express = require('express');
const router = express.Router();
const MaquinavirtualController = require('../controllers/maquinasvirtualesController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaMaquinaVirtual } = require('../validaciones/maquinavirtual');

router.get('/maquinasvirtuales', verificarToken, MaquinavirtualController.getAllMaquinasvirtuales);
router.get('/maquinasvirtuales/:id', verificarToken, MaquinavirtualController.getMaquinavirtualById);
router.post('/maquinasvirtuales', verificarToken, soloEncargado, validar(esquemaMaquinaVirtual), MaquinavirtualController.createMaquinavirtual);
router.put('/maquinasvirtuales/:id', verificarToken, soloEncargado, validar(esquemaMaquinaVirtual), MaquinavirtualController.updateMaquinavirtual);
router.delete('/maquinasvirtuales/:id', verificarToken, soloEncargado, MaquinavirtualController.deleteMaquinavirtual);

module.exports = router;
