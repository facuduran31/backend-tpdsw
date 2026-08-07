# Evidencia de tests

## Backend

Se corren con `npm test` (Jest + Supertest, `NODE_ENV=test`).

- `src/tests/laboratorios.controller.test.js`: test unitario del controller de Laboratorio, mockeando el modelo.
- `src/tests/laboratorios.integration.test.js`: test de integración sobre `GET /api/laboratorios`, levantando la app real con Supertest y mockeando solo el modelo.

Salida real de `npm test`:

```
> backend@1.0.0 test
> cross-env NODE_ENV=test jest --detectOpenHandles

PASS src/tests/laboratorios.integration.test.js
GET /api/laboratorios 200 11.463 ms - 27
PASS src/tests/laboratorios.controller.test.js

Test Suites: 2 passed, 2 total
Tests:       2 passed, 2 total
Snapshots:   0 total
Time:        2.082 s
Ran all test suites.
```

Además de estos tests automáticos, la migración a Drizzle y los cambios de autenticación/autorización se probaron manualmente contra una base MySQL real (Docker + `encargados_init.sql`) antes de cada commit: login, CRUD de cada entidad, protección de rutas por rol, y los intentos de escalación de privilegios (auto-promoción de rol, edición de datos de otro usuario, edición de un requerimiento ajeno).
