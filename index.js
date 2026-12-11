require('dotenv').config({ quiet: true });
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const { rutaNoEncontrada, manejarErrores } = require('./src/middlewares/errores');
const { origenesPermitidos } = require('./src/config/origenes');

const loginRouter = require('./src/routers/loginRouter');
const docentesRouter = require('./src/routers/docentesRouter');
const laboratoriosRouter = require('./src/routers/laboratoriosRouter');
const computadorasRouter = require('./src/routers/computadorasRouter');
const maquinasvirtualesRouter = require('./src/routers/maquinasvirtualesRouter');
const requerimientosRouter = require('./src/routers/requerimientosRouter');
const archivosRouter = require('./src/routers/archivosRouter');

const app = express();

app.use(express.json());
// Log de cada pedido en la consola (en los tests no, para que la salida se lea)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(cors({ origin: origenesPermitidos() }));

// Las imágenes subidas se sirven como archivos estáticos.
// nosniff: el navegador respeta el tipo de la respuesta y no "adivina" que un archivo es HTML o script.
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
);

app.use('/api/login', loginRouter);
app.use('/api', docentesRouter);
app.use('/api', laboratoriosRouter);
app.use('/api', computadorasRouter);
app.use('/api', maquinasvirtualesRouter);
app.use('/api', requerimientosRouter);
app.use('/api', archivosRouter);

app.use('/api', rutaNoEncontrada);
app.use(manejarErrores);

if (process.env.NODE_ENV !== 'test') {
  const puerto = process.env.PORT || 3180;
  app.listen(puerto, () => {
    console.log(`Servidor escuchando en http://localhost:${puerto}`);
  });
}

module.exports = app;
