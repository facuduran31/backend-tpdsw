# API REST

| Ambiente | URL base |
|---|---|
| Producción | `https://tpdsw.duransystems.com/api` |
| Docker compose | `http://localhost:8080/api` (por nginx) o `http://localhost:3180/api` (directo) |
| Desarrollo | `http://localhost:3180/api` |

Todas las rutas, salvo el login, piden el header `Authorization: Bearer <token>`. El token lo devuelve el login.
Cuerpos y respuestas en JSON; los errores tienen siempre la forma `{ mensaje, errores? }` (ver
[arquitectura](arquitectura.md#manejo-de-errores)).

Columna **Rol**: `Logueado` = cualquier usuario con sesión; `Encargado` = solo encargados (un docente recibe 403);
`Dueño` = el docente que cargó el requerimiento.

## Login

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| POST | `/login` | Público | `{ email, password }` | 200 `{ token, usuarioAutenticado: { legajo, nombre, apellido, email, tipoUsuario } }` · 400 · 401 |
| GET | `/login/verify` | Logueado | — | 200 con el usuario actual leído de la base · 401 |

## Laboratorios

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| GET | `/laboratorios` | Logueado | — | 200 lista |
| GET | `/laboratorios/:id` | Logueado | — | 200 · 404 |
| GET | `/laboratorios/:id/computadoras` | Logueado | — | 200 lista de computadoras del laboratorio · 404 |
| POST | `/laboratorios` | Encargado | `{ nombreLaboratorio }` | 201 `{ id }` · 400 |
| PUT | `/laboratorios/:id` | Encargado | `{ nombreLaboratorio }` | 200 laboratorio actualizado · 400 · 404 |
| DELETE | `/laboratorios/:id` | Encargado | — | 200 `{ mensaje }` (borra en cascada sus computadoras) · 404 · 409 si tiene requerimientos asignados |

## Computadoras

Dependen de un laboratorio (`laboratorioIdLaboratorio`).

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| GET | `/computadoras` | Logueado | — | 200 lista |
| GET | `/computadoras/:id` | Logueado | — | 200 · 404 |
| POST | `/computadoras` | Encargado | `{ procesador, descripcionRam, descripcionAlmacenamiento, laboratorioIdLaboratorio, imagen? }` | 201 `{ id }` · 400 · 404 si el laboratorio no existe |
| PUT | `/computadoras/:id` | Encargado | igual que el alta | 200 · 400 · 404 |
| DELETE | `/computadoras/:id` | Encargado | — | 200 `{ mensaje }` · 404 |

## Máquinas virtuales

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| GET | `/maquinasvirtuales` | Logueado | — | 200 lista |
| GET | `/maquinasvirtuales/:id` | Logueado | — | 200 · 404 |
| POST | `/maquinasvirtuales` | Encargado | `{ sistemaOperativo, materias, programas }` | 201 `{ id }` · 400 |
| PUT | `/maquinasvirtuales/:id` | Encargado | igual que el alta | 200 · 400 · 404 |
| DELETE | `/maquinasvirtuales/:id` | Encargado | — | 200 `{ mensaje }` · 404 |

## Docentes (usuarios)

Ninguna respuesta incluye la contraseña.

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| GET | `/docentes` | Encargado | — | 200 lista |
| GET | `/docentes/:legajo` | Encargado o el mismo usuario | — | 200 · 403 · 404 |
| POST | `/docentes` | Encargado | `{ legajo, nombre, apellido, email, password, tipoUsuario }` | 201 `{ legajo }` · 400 · 409 si el legajo o el email ya existen |
| PUT | `/docentes/:legajo` | Encargado o el mismo usuario | `{ nombre, apellido, email, password?, passwordActual?, tipoUsuario? }` | 200 usuario actualizado · 400 si el usuario cambia su propia contraseña sin `passwordActual` correcta · 403 · 404 · 409. La contraseña vacía no se cambia; el legajo nunca; el tipo solo lo cambia un encargado |
| DELETE | `/docentes/:legajo` | Encargado | — | 200 `{ mensaje }` · 404 · 409 si tiene requerimientos o si es el propio usuario |

## Requerimientos

| Método | Ruta | Rol | Qué hace | Respuesta |
|---|---|---|---|---|
| GET | `/requerimientos?estado=Pendiente,Atendido` | Encargado | **Listado con filtro** por uno o varios estados (sin `estado`, todos). Cada ítem trae `nombreDocente`, `apellidoDocente` y `nombreLaboratorio` | 200 · 400 si el estado no existe |
| GET | `/requerimientos/docente/:legajo?estado=` | Ese docente o Encargado | Requerimientos de un docente, con el mismo filtro | 200 · 403 |
| GET | `/requerimientos/:id` | Dueño o Encargado | **Detalle** con `docente: { legajo, nombre, apellido, email }` y `laboratorio: { idLaboratorio, nombreLaboratorio } \| null` | 200 · 403 · 404 |
| POST | `/requerimientos` | Docente | **CU Registrar requerimiento**: nace `Pendiente` y a nombre del docente del token | 201 `{ id }` · 400 · 403 |
| PUT | `/requerimientos/:id` | Dueño | Edita sus datos mientras esté `Pendiente` | 200 · 400 · 403 · 404 · 409 |
| PATCH | `/requerimientos/:id/atender` | Encargado | **CU Atender requerimiento**: `{ estado: 'Atendido' \| 'Finalizado', comentarioEncargado?, idLaboratorio? }`. Registra al encargado del token y, si cambió el estado, avisa al docente por mail | 200 `{ requerimiento, mailEnviado }` · 400 · 404 · 409 si está Finalizado o Cancelado |
| PATCH | `/requerimientos/:id/cancelar` | Dueño | **CU Cancelar requerimiento**: pasa a `Cancelado` si estaba `Pendiente` o `Atendido` | 200 · 403 · 404 · 409 |
| DELETE | `/requerimientos/:id` | Encargado | Borrado definitivo, solo de pendientes o cancelados | 200 `{ mensaje }` · 404 · 409 si está atendido o finalizado (queda como historial) |

Body del alta y de la edición:

| Campo | Tipo | Obligatorio |
|---|---|---|
| `tipoRequerimiento` | `'Reserva de laboratorio'` o `'Otro'` | Sí |
| `descripcion` | texto, hasta 45 caracteres | Si es `Otro` |
| `materia` | texto, hasta 45 caracteres | Si es reserva |
| `tipoReserva` | `'Anual'`, `'Cuatrimestral'` o `'Por fecha'` | Si es reserva |
| `fechaInicio`, `fechaFin` | `'AAAA-MM-DD'`; fin no anterior a inicio | Si es reserva |
| `horaInicio`, `horaFin` | `'HH:MM'`; fin posterior a inicio | Si es reserva |
| `hdmi`, `vga`, `mouse`, `zapatilla`, `proyector` | booleanos (o 1/0) | No |

Los campos que el docente no puede tocar (`estado`, `legajoDocente`, `legajoEncargado`,
`comentarioEncargado`, `idLaboratorio`) se descartan aunque vengan en el body.

Estados posibles:

```mermaid
stateDiagram-v2
    [*] --> Pendiente: docente registra
    Pendiente --> Atendido: encargado atiende
    Pendiente --> Finalizado: encargado atiende
    Atendido --> Finalizado: encargado atiende
    Pendiente --> Cancelado: docente cancela
    Atendido --> Cancelado: docente cancela
    Finalizado --> [*]
    Cancelado --> [*]
```

## Archivos (imágenes de computadoras)

| Método | Ruta | Rol | Qué hace | Respuesta |
|---|---|---|---|---|
| POST | `/archivos` | Encargado | `multipart/form-data` con el campo `file`; solo JPG, PNG o WebP de hasta 5 MB (se revisa el contenido, no solo el tipo declarado). El nombre en disco lo arma el servidor | 201 `{ id, imagen: 'uploads/<nombre>' }` · 400 |
| GET | `/archivos` | Encargado | Lista de archivos subidos | 200 |
| DELETE | `/archivos/:id` | Encargado | Borra el registro y el archivo | 200 · 404 · 409 si alguna computadora usa la imagen |
| GET | `/uploads/<nombre>` (fuera de `/api`) | Público | La imagen | 200 · 404 |

## Ejemplo con curl

```bash
TOKEN=$(curl -s -X POST http://localhost:3180/api/login -H "Content-Type: application/json" \
  -d '{"email":"encargado@demo.com","password":"salademo2026"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")

curl -s "http://localhost:3180/api/requerimientos?estado=Pendiente" -H "Authorization: Bearer $TOKEN"
```
