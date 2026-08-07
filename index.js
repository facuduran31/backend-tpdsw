// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs/promises');
const { eq } = require('drizzle-orm');
const app = express();
const port = 3000;
const maquinasvirtualesRouter = require('./src/routers/maquinasvirtualesRouter');
const computadorasRouter = require('./src/routers/computadorasRouter');
const requerimientosRouter = require('./src/routers/requerimientosRouter');
const laboratoriosRouter = require('./src/routers/laboratoriosRouter');
const docentesRouter = require('./src/routers/docentesRouter');
const { routerLogin, verificarToken } = require('./src/routers/loginRouter');
const { db } = require('./src/database/client');
const { files } = require('./src/database/schema');

// Middlewares
app.use(express.json());
app.use(morgan('dev'));
const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:4200').split(',');
app.use(cors({ origin: corsOrigins }));

// Rutas
app.use('/api/', maquinasvirtualesRouter);
app.use('/api/', computadorasRouter);
app.use('/api/', requerimientosRouter);
app.use('/api/', laboratoriosRouter);
app.use('/api/', docentesRouter);
app.use('/api/login', routerLogin);


// Ruta para guardar imagenes
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
const storage = multer.diskStorage({
    destination: (req, file, callBack) => {
        callBack(null, 'uploads')
    },
    filename: (req, file, callBack) => {
        const nombreSeguro = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        callBack(null, Date.now() + '-' + nombreSeguro)
    }
})
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callBack) => {
        if (file.mimetype.startsWith('image/')) {
            callBack(null, true);
        } else {
            callBack(new Error('Solo se permiten imágenes'));
        }
    },
})

// Rutas
app.get("/upload", async (req, res) => {
    const rows = await db.select().from(files);
    res.json(rows);
});

app.post('/file', upload.single('file'), async (req, res, next) => {
    const file = req.file;

    if (!file) {
        const error = new Error('No File')
        error.httpStatusCode = 400;
        return next(error)
    }

    const filesImg = {
        nombre: file.filename,
        imagen: file.path,
        fechaCreacion: null
    }

    await db.insert(files).values(filesImg);
    res.json(filesImg.imagen);
});

app.delete('/delete/:id', async (req, res) => {
    const { id } = req.params;
    await deleteFile(id);
    await db.delete(files).where(eq(files.id, id));
    res.json({ message: "The file was deleted" });
});

async function deleteFile(id) {
    const [archivo] = await db.select().from(files).where(eq(files.id, id));
    if (!archivo) {
        return;
    }

    try {
        await fs.unlink(path.resolve('./' + archivo.imagen));
    } catch (err) {
        console.error('no exite el archivo');
    }
}

// Correr frontend en carpeta dist
app.use(express.static(path.join(__dirname, 'dist/frontend')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/frontend/index.html'));
});

// Manejo de errores
app.use((err, req, res, next) => {
    res.status(err.httpStatusCode || 400).json({ error: err.message });
});

const isTest = process.env.NODE_ENV === 'test';

if (!isTest) {
  app.listen(port, () => {
    console.log(`Servidor Express escuchando en http://localhost:${port}`);
  });
}

module.exports = app;