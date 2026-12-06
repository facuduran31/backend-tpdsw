# Documentación

Sala de Encargados: sistema web para reservar laboratorios y gestionar sus equipos. Este es el índice de
la documentación. El backend es el repo principal; la documentación propia del front está en
[`frontend-tpdsw/docs`](https://github.com/facuduran31/frontend-tpdsw/blob/main/docs/README.md).

| Documento | Contenido |
|---|---|
| [Propuesta e instalación](../README.md) | Integrante, tema, alcance funcional, cómo levantarlo, usuarios de demo |
| [Relevamiento](relevamiento.md) | Cómo funciona la sala de encargados: el negocio detrás del sistema |
| [DER](der.md) | Modelo de datos y clases de negocio |
| [Arquitectura](arquitectura.md) | Capas, middlewares, recorrido de una request, autenticación, permisos, errores, dependencias |
| [API](api.md) | Todos los endpoints con el rol que piden y sus respuestas |
| [Tests](tests.md) | Tests unitarios y de integración, cómo correrlos y la evidencia de ejecución |
| [Despliegue](deploy.md) | Docker compose y producción |
| [Seguimiento](seguimiento.md) | Metodología, línea de tiempo, minutas e issues |
| [Arquitectura del front](https://github.com/facuduran31/frontend-tpdsw/blob/main/docs/arquitectura.md) | Componentes, `@Input`/`@Output`, guard, interceptor, servicios y modelo |
| [Tests del front](https://github.com/facuduran31/frontend-tpdsw/blob/main/docs/tests.md) | Tests unitarios de componentes y e2e con Playwright |

## Requisitos de la cátedra y dónde se cumplen (backend)

| Requisito | Dónde |
|---|---|
| Framework web con middlewares | Express; middlewares propios en [`src/middlewares/`](../src/middlewares) |
| API REST | [API](api.md) |
| Base persistente en un servicio externo | MySQL 8 (servicio `db` del compose o el MySQL del servidor) |
| Acceso con ORM | Drizzle ORM: [`src/database/schema.js`](../src/database/schema.js) y [`src/models/`](../src/models) |
| Arquitectura en capas | routers → controllers → models ([arquitectura](arquitectura.md#capas-del-backend)) |
| Validación de entrada | zod: [`src/validaciones/`](../src/validaciones) y [`middlewares/validar.js`](../src/middlewares/validar.js) |
| Errores informados por la API | Formato único `{ mensaje, errores? }` y [`middlewares/errores.js`](../src/middlewares/errores.js) |
| Dependencias registradas | [`package.json`](../package.json) y la [tabla de dependencias](arquitectura.md#dependencias) |
| Tests automatizados e integración | [Tests](tests.md) |
| Login con dos niveles de acceso | JWT con roles Docente y Encargado ([autenticación](arquitectura.md#autenticación-y-permisos)) |
| Protección de rutas por nivel | `verificarToken` y `soloEncargado` en cada router |
| Configuración por ambiente | Variables de entorno: [`.env.example`](../.env.example) |
