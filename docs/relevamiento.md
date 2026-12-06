# Relevamiento del negocio

Descripción de la Sala de Encargados de la facultad, relevada al armar la propuesta (2023). Es el punto
de partida del modelo de datos ([DER](der.md)) y de los casos de uso.

## La sala

La sala de encargados es el espacio físico donde los docentes gestionan la reserva de los laboratorios,
junto con elementos adicionales: notebooks, proyectores, zapatillas y cables HDMI y VGA. Las notebooks
y los proyectores tienen un código y una descripción propios; las zapatillas y los cables son genéricos.

## Laboratorios, computadoras y máquinas virtuales

- Un **laboratorio** es un salón con nombre e identificador, y tiene una cantidad de **computadoras** de
  escritorio.
- De cada computadora interesa el procesador, la memoria RAM instalada y el almacenamiento.
- Las computadoras de un laboratorio tienen instaladas las **máquinas virtuales** de las materias que se
  dictan ahí. De cada máquina virtual interesa el sistema operativo, las materias que la usan y los
  programas que trae. Una misma máquina virtual puede estar en varios laboratorios y servir a varias
  materias.

## Docentes y encargados

- De cada **docente** se conoce nombre, apellido, legajo, contraseña y correo electrónico.
- El **encargado** de laboratorio revisa las solicitudes, define su estado y le avisa al docente por
  mail.

## Circuito de una reserva

1. El docente pide una reserva por la web: materia, recursos que necesita, horario y tipo de reserva
   (anual, cuatrimestral o por fecha). Puede agregar un pedido adicional como comentario, por ejemplo
   instalar un programa en una máquina virtual.
2. El encargado revisa la solicitud, asigna un laboratorio y cambia el estado.
3. El docente recibe un mail con el estado final y el comentario del encargado.

## Lo que quedó fuera del alcance

| Idea del relevamiento | Por qué no está |
|---|---|
| Notebooks y proyectores con código propio | Se resolvió como recursos marcados en el requerimiento (HDMI, VGA, mouse, zapatilla, proyector), sin inventario individual |
| Calendario de disponibilidad de cada laboratorio | El encargado asigna el laboratorio al atender; el calendario queda como mejora futura |
