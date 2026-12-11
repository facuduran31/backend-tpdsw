// Subida de imágenes contra la base MySQL real del docker-compose (docker compose up -d db).
const request = require('supertest');
const app = require('../../../index');
const { db } = require('../../database/client');

// Un PNG real de 1x1 píxel
const pngReal = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
const svgConScript = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

let token;

beforeAll(async () => {
  const respuesta = await request(app)
    .post('/api/login')
    .send({ email: 'encargado@demo.com', password: 'salademo2026' });
  token = respuesta.body.token;
});

afterAll(async () => {
  await db.$client.end();
});

function subir(contenido, nombre, tipo) {
  return request(app)
    .post('/api/archivos')
    .set('Authorization', `Bearer ${token}`)
    .attach('file', contenido, { filename: nombre, contentType: tipo });
}

describe('Subida de imágenes', () => {
  it('rechaza un SVG (400)', async () => {
    const respuesta = await subir(svgConScript, 'dibujo.svg', 'image/svg+xml');

    expect(respuesta.status).toBe(400);
  });

  it('rechaza un archivo que dice ser PNG pero no lo es (400)', async () => {
    const respuesta = await subir(svgConScript, 'foto.png', 'image/png');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toBe('El archivo no es una imagen JPG, PNG o WebP válida');
  });

  it('acepta un PNG real, con un nombre armado por el servidor (201)', async () => {
    const respuesta = await subir(pngReal, 'mi foto.html.png', 'image/png');

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.imagen).toMatch(/^uploads\/\d+-\d+\.png$/);

    // Se sirve con nosniff
    const servida = await request(app).get('/' + respuesta.body.imagen);
    expect(servida.headers['x-content-type-options']).toBe('nosniff');

    // Limpieza: se borra el archivo subido (la respuesta trae su id)
    await request(app).delete(`/api/archivos/${respuesta.body.id}`).set('Authorization', `Bearer ${token}`);
  });
});

// Ayudas para los tests de imágenes y computadoras
const conToken = (pedido) => pedido.set('Authorization', `Bearer ${token}`);
const datosComputadora = (imagen) => ({
  procesador: 'Intel i5 (test)',
  descripcionRam: '8GB',
  descripcionAlmacenamiento: '256GB SSD',
  laboratorioIdLaboratorio: 1,
  imagen,
});
async function existeArchivo(id) {
  const lista = await conToken(request(app).get('/api/archivos'));
  return lista.body.some((archivo) => archivo.id === id);
}

describe('Imágenes de las computadoras', () => {
  it('no se puede borrar una imagen que usa una computadora (409); al borrar la computadora se borra su imagen', async () => {
    const imagen = (await subir(pngReal, 'a.png', 'image/png')).body;
    const { id: idComputadora } = (await conToken(request(app).post('/api/computadoras')).send(datosComputadora(imagen.imagen))).body;

    const borrarImagen = await conToken(request(app).delete(`/api/archivos/${imagen.id}`));
    expect(borrarImagen.status).toBe(409);

    await conToken(request(app).delete(`/api/computadoras/${idComputadora}`));
    expect(await existeArchivo(imagen.id)).toBe(false);
  });

  it('al cambiarle la imagen a una computadora se borra la anterior', async () => {
    const vieja = (await subir(pngReal, 'vieja.png', 'image/png')).body;
    const nueva = (await subir(pngReal, 'nueva.png', 'image/png')).body;
    const { id: idComputadora } = (await conToken(request(app).post('/api/computadoras')).send(datosComputadora(vieja.imagen))).body;

    const edicion = await conToken(request(app).put(`/api/computadoras/${idComputadora}`)).send(datosComputadora(nueva.imagen));

    expect(edicion.status).toBe(200);
    expect(await existeArchivo(vieja.id)).toBe(false);
    expect(await existeArchivo(nueva.id)).toBe(true);

    // Limpieza: borrar la computadora se lleva la imagen nueva
    await conToken(request(app).delete(`/api/computadoras/${idComputadora}`));
    expect(await existeArchivo(nueva.id)).toBe(false);
  });
});
