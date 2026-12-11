// La columna estado no tiene valor por defecto: un insert que no la manda tiene que fallar,
// en vez de crear un requerimiento con un estado que no existe en el sistema.
const { db } = require('../../database/client');

afterAll(async () => {
  await db.$client.end();
});

it('un requerimiento sin estado no se puede insertar', async () => {
  const insertSinEstado = db.$client.query(
    "INSERT INTO requerimiento (tipoRequerimiento, legajoDocente) VALUES ('Otro', '20001')",
  );

  await expect(insertSinEstado).rejects.toThrow(/estado/);
});
