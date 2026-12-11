# Arquitectura

## Vista general

```mermaid
flowchart LR
    U[Navegador] -->|HTML, JS, CSS| N[nginx]
    U -->|/api/... con token| N
    N -->|archivos del build| F[Front Angular compilado]
    N -->|proxy /api y /uploads| A[API Express :3180]
    A -->|Drizzle ORM + mysql2| D[(MySQL 8)]
    A -->|nodemailer, opcional| M[Servidor SMTP]
```

- **Front**: Angular 15 (repo [`frontend-tpdsw`](https://github.com/facuduran31/frontend-tpdsw)). Es una SPA:
  el navegador baja la aplicación una vez y después solo pide datos a la API.
- **API**: Express 4, REST y JSON. No sirve el front: de eso se encarga nginx.
- **Base**: MySQL 8, en un servicio aparte. La API se conecta con un pool de conexiones de `mysql2`,
  a través de Drizzle ORM.
- **nginx** entrega el front compilado y deriva a la API lo que empieza con `/api/` o `/uploads/`. Así el
  front y la API comparten origen y en producción no hace falta CORS.

## Capas del backend

```
index.js                 arma la app: middlewares globales, routers y manejo de errores
src/
  routers/               una URL por línea, con su cadena de middlewares y el controller que la atiende
  middlewares/           lógica que se repite en muchas rutas: autenticación, rol, validación, errores, subida de imágenes
  validaciones/          esquemas de zod: qué forma tiene que tener el body de cada alta o edición
  controllers/           lógica HTTP y reglas de negocio: lee la request, controla permisos y estados, arma la respuesta
  models/                acceso a datos con Drizzle: cada método es una consulta
  services/mail.js       envío del mail de cambio de estado
  database/
    schema.js            las tablas de MySQL descriptas en JavaScript, para Drizzle
    client.js            pool de conexiones y la instancia de Drizzle
  tests/                 unitarios (sin base) e integracion/ (contra MySQL)
db/init.sql              estructura y datos de demo de la base
```

Cada capa solo conoce a la de abajo: un router llama a un controller, un controller a un model, y un
model a Drizzle. El controller no arma SQL y el model no sabe de HTTP (no recibe `req` ni `res`).

| Capa | Ejemplo | Responsabilidad |
|---|---|---|
| Router | `requerimientosRouter.js` | Qué método y URL, qué middlewares se aplican y qué controller responde |
| Middleware | `auth.js` → `soloEncargado` | Una decisión que se repite: si sigue (`next()`) o corta con un error |
| Controller | `requerimientosController.atenderRequerimiento` | Reglas del caso de uso: que exista (404), que el estado lo permita (409), avisar por mail |
| Model | `requerimientosModel.atenderRequerimiento` | La consulta: `UPDATE requerimiento SET ... WHERE idRequerimiento = ?` escrita con Drizzle |

## Qué es un middleware

En Express, un middleware es una función `(req, res, next)` que se ejecuta en orden durante una request.
Puede hacer una de dos cosas:

- llamar a `next()` para que siga el siguiente de la cadena, o
- responder (`res.status(...).json(...)`) y cortar la cadena.

El manejador de errores es un middleware especial de cuatro parámetros, `(err, req, res, next)`: Express
lo llama cuando algún paso hace `next(err)`.

### Middlewares de la API, en el orden en que se ejecutan

| # | Middleware | Dónde | Qué hace | Si falla |
|---|---|---|---|---|
| 1 | `express.json()` | `index.js` (global) | Convierte el body JSON en `req.body` | 400 «El cuerpo de la petición no es un JSON válido» |
| 2 | `morgan('dev')` | `index.js` (global, no en tests) | Escribe en la consola cada pedido con su código y tiempo | — |
| 3 | `cors(...)` | `index.js` (global) | Le dice al navegador qué orígenes pueden llamar a la API (`CORS_ORIGIN`). Hace falta en desarrollo, donde el front está en otro puerto | El navegador bloquea la respuesta |
| 4 | `express.static('uploads')` | `index.js`, ruta `/uploads` | Sirve las imágenes subidas como archivos | — |
| 5 | `verificarToken` | `middlewares/auth.js`, en cada ruta protegida | Lee `Authorization: Bearer <token>`, lo verifica con `JWT_SECRET` y guarda el usuario en `req.usuarioAutenticado` | 401 |
| 6 | `soloEncargado` | `middlewares/auth.js`, en las rutas de escritura del catálogo, docentes, atender y archivos | Deja pasar solo si `tipoUsuario` es `Encargado` | 403 |
| 7 | `validar(esquema)` | `middlewares/validar.js`, en altas y ediciones | Valida `req.body` con zod; descarta los campos que el esquema no conoce | 400 con la lista de errores por campo |
| 8 | `subirImagen.single('file')` | `middlewares/subirImagen.js` (multer), en `POST /api/archivos` | Guarda la imagen en `uploads/` con nombre único; solo imágenes de hasta 5 MB | 400 |
| 9 | `rutaNoEncontrada` | `middlewares/errores.js`, después de los routers | Ninguna ruta de `/api` coincidió | 404 |
| 10 | `manejarErrores` | `middlewares/errores.js`, último | Atrapa los errores que llegan con `next(err)`; el detalle va al log, al cliente un mensaje | 400 o 500 |

En el router se lee la cadena completa de cada ruta:

```js
router.patch('/requerimientos/:id/atender',
  verificarToken,            // ¿hay sesión? si no, 401
  soloEncargado,             // ¿es encargado? si no, 403
  validar(esquemaAtender),   // ¿el body es correcto? si no, 400
  RequerimientosController.atenderRequerimiento);
```

Hay controles que **no** son middleware porque dependen del dato guardado: «solo el docente que lo
cargó puede cancelarlo» necesita leer primero el requerimiento de la base, así que vive en el controller.

## Recorrido de una request: el encargado atiende un requerimiento

```mermaid
sequenceDiagram
    participant B as Navegador (Angular)
    participant I as AuthInterceptor
    participant X as nginx
    participant R as Router + middlewares
    participant C as RequerimientosController
    participant M as RequerimientosModel
    participant DB as MySQL

    B->>I: PATCH /api/requerimientos/5/atender {estado, idLaboratorio}
    I->>X: agrega Authorization: Bearer <token>
    X->>R: proxy a la API
    R->>R: verificarToken → soloEncargado → validar(esquemaAtender)
    R->>C: atenderRequerimiento(req, res, next)
    C->>M: getRequerimientoById(5)
    M->>DB: SELECT ... LEFT JOIN usuario, laboratorio
    DB-->>M: fila
    C->>C: ¿existe? ¿no está Finalizado ni Cancelado?
    C->>M: atenderRequerimiento(5, cambios)
    M->>DB: UPDATE requerimiento SET estado, idLaboratorio, legajoEncargado...
    C->>C: si cambió el estado, mail al docente (services/mail.js)
    C-->>B: 200 {requerimiento, mailEnviado}
```

## Autenticación y permisos

**Login.**
1. `POST /api/login` busca el usuario por email.
2. Compara la contraseña con el hash guardado (`bcrypt.compare`).
3. Si coincide, firma un **JWT** con los datos del usuario (sin la contraseña) y la clave `JWT_SECRET`. El token vence a las 8 horas, una jornada: el front lo guarda en `localStorage` y, si alguien lo robara, le serviría por menos tiempo.

**Peticiones siguientes.**
- El front manda el token en cada pedido. `verificarToken` comprueba la firma: si alguien cambia el contenido del token, la firma deja de coincidir.
- Un JWT está firmado, no cifrado: cualquiera puede leer su contenido. Por eso no lleva la contraseña.
- Los permisos se leen del token. Si un encargado le cambia el rol a alguien, el cambio rige cuando esa persona vuelve a iniciar sesión, como máximo en 8 horas.

**Contraseñas.** Se guardan con **bcrypt**: un hash con sal, de un solo sentido. Ni la base ni la API
pueden recuperar la contraseña original; solo comparar.

**Niveles de acceso.**

| Acción | Docente | Encargado |
|---|---|---|
| Ver laboratorios, computadoras y máquinas virtuales | Sí | Sí |
| Crear, editar o borrar laboratorios, computadoras y máquinas virtuales | No (403) | Sí |
| Gestionar docentes | Solo su propio perfil, sin cambiar rol ni legajo | Sí |
| Registrar un requerimiento | Sí, siempre a su nombre y Pendiente | No |
| Editar o cancelar un requerimiento | Solo los suyos y según el estado | No |
| Ver requerimientos | Solo los suyos | Todos, con filtro por estado |
| Atender un requerimiento | No | Sí |

## Manejo de errores

Todas las respuestas de error tienen la misma forma:

```json
{ "mensaje": "Datos inválidos", "errores": [{ "campo": "fechaFin", "mensaje": "La fecha de fin no puede ser anterior a la de inicio" }] }
```

| Código | Cuándo |
|---|---|
| 400 | El body no pasa la validación, JSON mal formado o archivo inválido |
| 401 | Falta el token, está vencido o es inválido; credenciales incorrectas |
| 403 | Hay sesión pero el rol o el dueño no corresponden |
| 404 | El recurso o la ruta no existen |
| 409 | El estado no permite la operación, o el dato está repetido o en uso |
| 500 | Error inesperado: se registra en la consola del servidor y al cliente le llega un mensaje genérico |

Los controllers usan `try/catch` y, ante un error inesperado, llaman a `next(err)`. Así todos terminan en
`manejarErrores` y un error de la base nunca tira el proceso.

## Dependencias

| Paquete | Para qué | Dónde se usa |
|---|---|---|
| `express` | Framework web: rutas, middlewares, requests y respuestas | `index.js`, `src/routers/` |
| `cors` | Middleware que habilita pedidos desde el origen del front | `index.js` |
| `morgan` | Middleware de log de cada request | `index.js` |
| `dotenv` | Carga las variables de `.env` en `process.env` | `index.js`, `src/database/client.js` |
| `mysql2` | Driver de MySQL (el pool de conexiones) | `src/database/client.js` |
| `drizzle-orm` | ORM: tablas declaradas en JS y consultas con funciones (`select`, `insert`, `eq`, `inArray`) en lugar de SQL a mano; siempre parametrizadas | `src/database/`, `src/models/` |
| `jsonwebtoken` | Firmar y verificar los tokens de sesión | `loginController.js`, `middlewares/auth.js` |
| `bcryptjs` | Hash de contraseñas (versión en JavaScript puro, sin compilación nativa) | `docentesModel.js`, `loginController.js` |
| `zod` | Esquemas para validar el body de cada request | `src/validaciones/`, `middlewares/validar.js` |
| `multer` | Middleware para recibir archivos `multipart/form-data` | `middlewares/subirImagen.js` |
| `nodemailer` | Enviar el mail de cambio de estado por SMTP | `src/services/mail.js` |
| `jest` (dev) | Framework de tests | `src/tests/` |
| `supertest` (dev) | Hace requests HTTP a la app sin levantar un puerto | `src/tests/integracion/` |
| `cross-env` (dev) | Pone `NODE_ENV=test` igual en Windows y en Linux | scripts de `package.json` |

## Configuración por entorno

Todo lo que cambia entre la PC, Docker y el servidor está en variables de entorno, con un `.env` que no se
versiona. El modelo está en [`.env.example`](../.env.example):

- `PORT`
- `DB_*`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `MAIL_*`

El código no tiene valores fijos de ningún ambiente.
