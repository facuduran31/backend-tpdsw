const nodemailer = require('nodemailer');

// Los valores que vienen del usuario se escapan para que no puedan meter HTML en el mail
function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Avisa al docente que cambió el estado de su requerimiento.
// Devuelve true si se mandó y false si no (sin configuración o error de envío).
async function enviarMailCambioDeEstado({ para, estadoAnterior, estadoNuevo, comentario }) {
  if (!process.env.MAIL_USER) {
    console.log('Mail no enviado: falta configurar MAIL_USER (y MAIL_HOST, MAIL_PORT, MAIL_PASS) en el .env');
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: para,
      subject: 'Actualización de requerimiento',
      html: `
        <h3>Tu requerimiento fue actualizado</h3>
        <p><b>Estado anterior:</b> ${escaparHtml(estadoAnterior)}</p>
        <p><b>Nuevo estado:</b> ${escaparHtml(estadoNuevo)}</p>
        <p><b>Comentario:</b> ${escaparHtml(comentario || 'Sin comentario')}</p>
      `,
    });
    return true;
  } catch (err) {
    console.error('Error enviando mail:', err.message);
    return false;
  }
}

module.exports = { enviarMailCambioDeEstado };
