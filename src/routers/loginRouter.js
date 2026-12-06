const express = require('express');
const router = express.Router();
const LoginController = require('../controllers/loginController');
const { verificarToken } = require('../middlewares/auth');
const { validar } = require('../middlewares/validar');
const { esquemaLogin } = require('../validaciones/login');

router.post('/', validar(esquemaLogin), LoginController.login);
router.get('/verify', verificarToken, LoginController.verify);

module.exports = router;
