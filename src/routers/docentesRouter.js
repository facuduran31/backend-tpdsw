const express = require('express');
const router = express.Router();
const DocentesController = require('../controllers/docentesController');
const { verificarToken, soloEncargado } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaDocenteAlta, esquemaDocenteEdicion } = require('../validaciones/docente');

// Ver o editar un usuario lo puede hacer el Encargado o el propio usuario: eso lo controla el controller
router.get('/docentes', verificarToken, soloEncargado, DocentesController.getAllDocentes);
router.get('/docentes/:legajo', verificarToken, DocentesController.getDocenteByLegajo);
router.post('/docentes', verificarToken, soloEncargado, validar(esquemaDocenteAlta), DocentesController.createDocente);
router.put('/docentes/:legajo', verificarToken, validar(esquemaDocenteEdicion), DocentesController.updateDocente);
router.delete('/docentes/:legajo', verificarToken, soloEncargado, DocentesController.deleteDocente);

module.exports = router;
