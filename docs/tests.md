# Tests automáticos del backend

Framework: **Jest**. Las requests HTTP de los tests de integración se hacen con **supertest**, que llama a la
app de Express sin abrir un puerto.

| Script | Qué corre | Necesita |
|---|---|---|
| `npm test` | Tests unitarios (`src/tests/*.test.js`) | Nada: no tocan la base |
| `npm run test:integracion` | Tests de integración (`src/tests/integracion/`) | La base del compose: `docker compose up -d db` |

`src/tests/setup.js` completa las variables que falten (por ejemplo `JWT_SECRET` y los datos de la base del
compose), así los tests corren en un clon recién bajado, sin `.env`.

## Unitarios

Un test unitario prueba **una pieza aislada**: se le pasan entradas armadas a mano y se mira qué hace.

- Las dependencias se reemplazan por dobles de prueba:
  - `jest.fn()` es una función falsa que registra cómo la llamaron;
  - `jest.mock()` reemplaza un módulo entero.
- Por eso no necesitan la base ni un servidor andando.

| Archivo | Qué prueba |
|---|---|
| `auth.test.js` | `verificarToken`: sin token → 401; token inválido → 401; token válido → llama a `next()` y deja el usuario en `req.usuarioAutenticado`. `soloEncargado`: Docente → 403; Encargado → `next()`. Se usan `req`, `res` y `next` falsos |
| `validar.test.js` | `validar(esquema)`: body inválido → 400 con los errores por campo; body válido → `next()` y los campos desconocidos se descartan |
| `laboratorios.controller.test.js` | `LaboratorioController.getAllLaboratorios` con el model reemplazado por `jest.mock`: devuelve la lista con `res.json`; si el model falla, pasa el error a `next` |

## Integración

Un test de integración prueba **varias piezas juntas**. Acá recorre todo el camino:

- request HTTP;
- router y middlewares;
- controller;
- model y Drizzle;
- MySQL real con los datos de demo.

`integracion/requerimientos.test.js` recorre los dos casos de uso relacionados:

1. El docente inicia sesión y **registra** un requerimiento. Manda `estado: 'Atendido'` a propósito, y el servidor lo ignora y lo crea `Pendiente`.
2. El encargado inicia sesión y lo encuentra en `GET /api/requerimientos?estado=Pendiente` (filtro).
3. El encargado lo **atiende** con `PATCH /atender` y le asigna un laboratorio.
4. El detalle muestra el estado `Atendido`, el laboratorio y el docente.
5. Un docente que intenta `POST /api/laboratorios` recibe 403.

Al final borra el requerimiento creado y cierra el pool de conexiones.

## Evidencia de ejecución

Salida de `npx cross-env NODE_ENV=test jest --testPathIgnorePatterns integracion --verbose`:

```
PASS src/tests/auth.test.js
  verificarToken
    √ sin token responde 401 (24 ms)
    √ con un token inválido responde 401 (3 ms)
    √ con un token válido llama a next y deja el usuario en la request (16 ms)
  soloEncargado
    √ a un Docente le responde 403 (3 ms)
    √ a un Encargado lo deja pasar (2 ms)
PASS src/tests/validar.test.js
  validar
    √ con un body inválido responde 400 con los errores por campo (31 ms)
    √ con un body válido llama a next y descarta los campos desconocidos (3 ms)
PASS src/tests/laboratorios.controller.test.js
  LaboratorioController - getAllLaboratorios
    √ devuelve la lista de laboratorios (17 ms)
    √ pasa el error a next si falla la base (2 ms)
Test Suites: 3 passed, 3 total
Tests:       9 passed, 9 total
```

Salida de `npm run test:integracion -- --verbose`, con la base del compose levantada:

```
PASS src/tests/integracion/requerimientos.test.js (6.046 s)
  Flujo de un requerimiento
    √ el docente inicia sesión y registra un requerimiento (635 ms)
    √ el encargado lo ve en el listado de pendientes (294 ms)
    √ el encargado lo atiende asignando un laboratorio (120 ms)
    √ el detalle muestra el estado Atendido y el laboratorio (27 ms)
    √ un docente no puede crear laboratorios (403) (14 ms)
Test Suites: 1 passed, 1 total
Tests:       5 passed, 5 total
```

## Control de los tests

Para comprobar que el test del 403 detecta el problema que protege:

1. Se sacó `soloEncargado` de la ruta `POST /laboratorios`.
2. Se corrió la integración: el test «un docente no puede crear laboratorios» falló, porque recibió 201 en lugar de 403.
3. Se volvió a poner el middleware y el test pasó otra vez.

Los tests del front (unitarios de componentes con Karma/Jasmine y el e2e con Playwright) están en el repo
[`frontend-tpdsw`](https://github.com/facuduran31/frontend-tpdsw/blob/main/docs/tests.md).
