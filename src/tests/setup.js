// Se ejecuta antes de los tests: carga el .env si existe y completa lo que falte,
// así los tests corren también en un clon limpio (con la base del docker-compose).
require('dotenv').config({ quiet: true });

const valoresPorDefecto = {
  JWT_SECRET: 'secreto-solo-para-tests',
  DB_HOST: '127.0.0.1',
  DB_PORT: '3318',
  DB_USER: 'root',
  DB_PASSWORD: 'root',
  DB_NAME: 'encargados',
};

for (const [nombre, valor] of Object.entries(valoresPorDefecto)) {
  if (!process.env[nombre]) {
    process.env[nombre] = valor;
  }
}
