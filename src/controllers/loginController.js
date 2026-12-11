const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UsuarioModel = require('../models/docentesModel');

class LoginController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const [usuario] = await UsuarioModel.getParaLogin(email);

      // El mismo mensaje si no existe el email o si la contraseña no coincide
      if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
        return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
      }

      // El token guarda los datos del usuario, nunca la contraseña.
      // Dura una jornada (8 h): el front lo guarda en localStorage, así que si alguien lo robara
      // le serviría por menos tiempo.
      const { password: _password, ...usuarioAutenticado } = usuario;
      const token = jwt.sign(usuarioAutenticado, process.env.JWT_SECRET, { expiresIn: '8h' });

      res.json({ token, usuarioAutenticado });
    } catch (err) {
      next(err);
    }
  }

  // verificarToken ya validó el token; acá se devuelve el usuario actual de la base
  async verify(req, res, next) {
    try {
      const [usuario] = await UsuarioModel.getDocenteByLegajo(req.usuarioAutenticado.legajo);
      if (!usuario) {
        return res.status(401).json({ mensaje: 'Tu sesión venció, iniciá sesión de nuevo' });
      }
      res.json(usuario);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new LoginController();
