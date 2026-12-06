const jwt = require('jsonwebtoken');

// Lee "Authorization: Bearer <token>", lo verifica y deja el usuario en req.usuarioAutenticado.
// Si falta o es inválido responde 401.
function verificarToken(req, res, next) {
  const encabezado = req.header('Authorization') || '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Tu sesión venció, iniciá sesión de nuevo' });
  }

  try {
    req.usuarioAutenticado = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ mensaje: 'Tu sesión venció, iniciá sesión de nuevo' });
  }
}

// Se usa después de verificarToken. Si el usuario no es Encargado responde 403.
function soloEncargado(req, res, next) {
  if (req.usuarioAutenticado.tipoUsuario !== 'Encargado') {
    return res.status(403).json({ mensaje: 'Solo un encargado puede hacer esto' });
  }
  next();
}

module.exports = { verificarToken, soloEncargado };
