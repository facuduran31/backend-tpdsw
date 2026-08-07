const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UsuarioModel = require('../models/docentesModel');
const SECRET_KEY = process.env.JWT_SECRET;
const routerLogin = express.Router();

routerLogin.post('/', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [usuarioEncontrado] = await UsuarioModel.getByEmail(email);

    if (!usuarioEncontrado || !(await bcrypt.compare(password, usuarioEncontrado.password))) {
      return res.status(401).json({ error: 'No se encontró ningún usuario con esas credenciales.' });
    }

    const { password: _password, ...usuarioAutenticado } = usuarioEncontrado;

    // Generar y enviar token
    jwt.sign(usuarioAutenticado, SECRET_KEY, { expiresIn: '24h' }, (err, token) => {
      if (err) {
        return res.status(500).json({ error: 'Error al generar el token.' });
      }

      res.json({ token, usuarioAutenticado });
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al verificar las credenciales.' });
  }
});

routerLogin.get('/verify', (req, res) => {
  const token = req.header('Authorization');

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      // El token no es válido.
      return res.status(401).json({ error: 'Token inválido.', token: token });
    }

    // Verificar el tipo de usuario
    const tipoUsuario = decoded.tipoUsuario;
    if (tipoUsuario !== 'Docente' && tipoUsuario !== 'Encargado') {
      return res.status(403).json({ error: 'Acceso denegado. Tipo de usuario no válido.' });
    }

    res.json({ mensaje: 'Token válido.', usuarioAutenticado: decoded, token, expirado: isTokenExpirado(token)});
  });
});

function isTokenExpirado(token) {
  const { exp } = jwt.decode(token);
  const now = Date.now() / 1000;
  return now > exp;
}

// Middleware para verificar el token en las rutas protegidas.
function verificarToken(req, res, next) {
  const token = req.header('Authorization');

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      // El token no es válido.
      return res.status(401).json({ error: 'Token inválido.' });
    }

    // Verificar el tipo de usuario
    const tipoUsuario = decoded.tipoUsuario;
    if (tipoUsuario !== 'Docente' && tipoUsuario !== 'Encargado') {
      return res.status(403).json({ error: 'Acceso denegado. Tipo de usuario no válido.' });
    }

    req.usuarioAutenticado = decoded;
    next();
  });
}

module.exports = {
  routerLogin,
  verificarToken
};
