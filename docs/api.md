# API

Base URL: `http://localhost:3000/api`

Las rutas marcadas con 🔒 requieren el header `Authorization` con el token JWT que devuelve el login (se manda tal cual, sin el prefijo `Bearer`).

## Login

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| POST | `/login` | Recibe `{ email, password }`, devuelve `{ token, usuarioAutenticado }`. |
| GET | `/login/verify` 🔒 | Valida el token y devuelve el usuario decodificado. |

## Laboratorios

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/laboratorios` 🔒 | Lista todos los laboratorios. |
| GET | `/laboratorios/:id` 🔒 | Detalle de un laboratorio. |
| GET | `/laboratorios/:id/computadoras` 🔒 | Computadoras de un laboratorio. |
| POST | `/laboratorios` 🔒 | Crea un laboratorio. |
| PUT | `/laboratorios/:id` 🔒 | Edita un laboratorio. |
| DELETE | `/laboratorios/:id` 🔒 | Elimina un laboratorio (borra en cascada sus computadoras). |

## Computadoras

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/computadoras` 🔒 | Lista todas las computadoras. |
| GET | `/computadoras/:id` 🔒 | Detalle de una computadora. |
| POST | `/computadoras` 🔒 | Crea una computadora (depende de un `laboratorio_idLaboratorio`). |
| PUT | `/computadoras/:id` 🔒 | Edita una computadora. |
| DELETE | `/computadoras/:id` 🔒 | Elimina una computadora. |

## Máquinas virtuales

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/maquinasvirtuales` 🔒 | Lista todas las máquinas virtuales. |
| GET | `/maquinasvirtuales/:id` 🔒 | Detalle de una máquina virtual. |
| POST | `/maquinasvirtuales` 🔒 | Crea una máquina virtual. |
| PUT | `/maquinasvirtuales/:id` 🔒 | Edita una máquina virtual. |
| DELETE | `/maquinasvirtuales/:id` 🔒 | Elimina una máquina virtual. |

## Docentes / usuarios

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/docentes` 🔒 | Lista todos los usuarios. |
| GET | `/docentes/:id` 🔒 | Detalle de un usuario (por legajo). |
| POST | `/docentes` 🔒 | Crea un usuario. Solo un Encargado puede hacerlo. |
| PUT | `/docentes/:id` 🔒 | Edita un usuario. Un Docente solo puede editar su propio legajo, y no puede cambiarse el `tipoUsuario`. Un Encargado puede editar cualquier usuario. |
| DELETE | `/docentes/:id` 🔒 | Elimina un usuario. Solo un Encargado puede hacerlo. |

## Requerimientos

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/requerimientos` 🔒 | Lista todos los requerimientos. |
| GET | `/requerimientos/:id` 🔒 | Detalle de un requerimiento. |
| GET | `/requerimientos/docente/:id` 🔒 | Requerimientos de un docente (por legajo). |
| POST | `/requerimientos` 🔒 | Crea un requerimiento. Si lo crea un Docente, el `legajoDocente` se fuerza al del usuario autenticado. |
| PUT | `/requerimientos/:id` 🔒 | Edita un requerimiento (usado tanto por el Docente para editar el suyo como por el Encargado para atenderlo). Un Docente solo puede editar los propios; un Encargado puede editar cualquiera. Si cambia el `estado`, se le manda un mail al docente. |
| DELETE | `/requerimientos/:id` 🔒 | Cancela/elimina un requerimiento. Mismo criterio de permisos que el PUT. |

## Archivos (imágenes de computadoras)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| GET | `/upload` | Lista los archivos subidos. |
| POST | `/file` | Sube un archivo (`multipart/form-data`, campo `file`). |
| DELETE | `/delete/:id` | Elimina un archivo. |
