# Documentación

Índice de la documentación del proyecto backend.

- [Propuesta e instalación](../README.md)
- [Documentación de la API](./api.md)
- [Evidencia de tests](./tests.md)

## Seguimiento de avances

El proyecto se cursó originalmente en grupo, pero los dos compañeros abandonaron la materia durante el cuatrimestre. Al quedar como trabajo individual, el seguimiento de avances y decisiones se lleva a través del historial de commits de este repositorio (`git log`) en lugar de actas de reunión.

## Estado funcional

- CRUD completo de Usuario, Laboratorio, Máquina Virtual, Computadora (dependiente de Laboratorio) y Requerimiento.
- Login con JWT y dos niveles de acceso (Docente / Encargado), con protección de rutas por rol.
- Registrar, atender y cancelar un requerimiento (los tres CUU/Epic de la propuesta).
- Notificación por mail al docente cuando cambia el estado de su requerimiento.
