# Seguimiento del proyecto

## Metodología

Kanban. En la etapa grupal (2023) el tablero estaba en Trello, con cuatro listas y un color por tipo de
tarea, y una captura semanal del tablero en el documento de seguimiento del grupo:

| Lista | Para qué |
|---|---|
| To do | Lo pendiente |
| Doing | Lo que se está trabajando |
| En revisión | Lo terminado que falta revisar o mergear |
| Merge / Finish | Lo ya integrado |

Colores: rojo para tareas de frontend, azul para backend y verde para el resto.

Desde la etapa individual, el seguimiento está en los **issues de GitHub** de cada repo, y cada issue
se cierra con el commit que lo resuelve:

- Backend: <https://github.com/facuduran31/backend-tpdsw/issues?q=is%3Aissue>
- Frontend: <https://github.com/facuduran31/frontend-tpdsw/issues?q=is%3Aissue>

## Línea de tiempo

| Período | Qué pasó |
|---|---|
| Jun-2023 | Propuesta presentada por PR al repo de la cátedra (grupo Duran, Gianotto, Simbel) |
| Jul a sep-2023 | Configuración inicial de Express y Angular, CRUD de máquinas virtuales, login con token y vista de laboratorios. Aportes de Santino Simbel en agosto y septiembre; seguimiento semanal en Trello |
| Oct a dic-2023 | API REST por entidad, computadoras por laboratorio, imágenes de computadoras, requerimientos (alta, edición, mis requerimientos, detalle para el encargado), panel docente y navbar por tipo de usuario |
| Mar-2024 | Correcciones de requerimientos y fechas, paneles por tipo de usuario, subida de imágenes con multer |
| Nov-2024 a abr-2026 | Variables de entorno, primer deploy, tests de laboratorio (unitario e integración) y notificación por mail con nodemailer. El trabajo sigue en forma individual |
| Ago-2026 | Puesta en limpio: Drizzle ORM, contraseñas con bcrypt, JWT desde `.env`, protección de rutas, Angular Material, Docker |
| Dic-2026 | Entrega final: middlewares de rol y validación, filtro por estado, cancelar y atender, CRUD de docentes, responsive, tests unitarios, de integración y e2e, deploy |

El detalle commit por commit está en el historial de cada repo (`git log`).

## Minutas

| Fecha | Tema | Resumen |
|---|---|---|
| 2023 | Relevamiento de la sala | Descripción del negocio que dio origen al modelo: ver [relevamiento](relevamiento.md) |
| Jun-2023 | Revisión de la propuesta | Comentario del docente en la PR de la propuesta; se corrigió el formato |
| 06-12-2026 | Plan de entrega final | Se relevan los requisitos de aprobación contra el código y se abren los issues de la etapa final |
