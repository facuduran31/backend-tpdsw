# Sala de Encargados (TP Desarrollo de Software, UTN FRRo)

Sistema web para la sala de encargados de laboratorios de la facultad:

- los **docentes** piden reservas de laboratorio con los recursos que necesitan;
- los **encargados** las atienden, asignan el laboratorio y le avisan al docente por mail;
- los encargados también administran los laboratorios, sus computadoras, las máquinas virtuales y los usuarios.

- **App publicada**: <https://tpdsw.duransystems.com>
- **Documentación**: [docs/](docs/README.md): DER, arquitectura, API, tests, despliegue y seguimiento.

# Propuesta

## Grupo

### Integrantes

- 50204 - Duran, Facundo Nicolás

La propuesta original (2023) era grupal, con Leandro Gianotto (49853) y Santino Simbel (49438), que dejaron
la materia. El trabajo se terminó en forma individual.

### Repositorios

- [frontend app](https://github.com/facuduran31/frontend-tpdsw)
- [backend app](https://github.com/facuduran31/backend-tpdsw)
- Propuesta original en el repo de la cátedra: [PR #11 de utnfrrodsw/tp](https://github.com/utnfrrodsw/tp/pull/11)

## Tema

### Descripción

Los docentes reservan laboratorios para un día, un cuatrimestre o el año, con recursos adicionales
(proyector, cables HDMI y VGA, mouse, zapatilla), o hacen otros pedidos a la sala. Los encargados revisan cada
requerimiento, asignan un laboratorio, cambian su estado y el docente recibe un mail. Los encargados también
mantienen el inventario de laboratorios, computadoras y máquinas virtuales. Detalle en el
[relevamiento](docs/relevamiento.md).

### Modelo

[DER con la descripción de cada clase de negocio](docs/der.md).

```mermaid
erDiagram
    USUARIO ||--o{ REQUERIMIENTO : "pide o atiende"
    LABORATORIO |o--o{ REQUERIMIENTO : "se asigna a"
    LABORATORIO ||--o{ COMPUTADORA : "tiene"
    COMPUTADORA }o--o{ MAQUINAVIRTUAL : "tiene instalada"
```

## Alcance funcional

### Alcance mínimo (regularidad)

| Req | Detalle |
|:-|:-|
| CRUD simple | 1. CRUD Laboratorio<br>2. CRUD Máquina Virtual<br>3. CRUD Usuario (docentes y encargados) |
| CRUD dependiente | 1. CRUD Computadora {depende de} CRUD Laboratorio<br>2. CRUD Requerimiento {depende de} CRUD Usuario y CRUD Laboratorio |
| Listado + detalle | 1. Listado de requerimientos filtrado por estado: muestra docente, tipo, materia, fechas, laboratorio y estado ⇒ detalle con los datos del requerimiento, del docente y del laboratorio asignado |
| CUU/Epic | 1. Registrar requerimiento |

### Adicionales para aprobación

| Req | Detalle |
|:-|:-|
| CRUD | 1. CRUD Usuario<br>2. CRUD Laboratorio<br>3. CRUD Computadora<br>4. CRUD Máquina Virtual<br>5. CRUD Requerimiento |
| CUU/Epic | 1. Registrar requerimiento (docente)<br>2. Atender requerimiento (encargado): toma el requerimiento registrado, le asigna un laboratorio y le cambia el estado<br>3. Cancelar requerimiento (docente) |

### Alcance adicional voluntario

| Req | Detalle |
|:-|:-|
| Listados | 1. Mis requerimientos del docente, filtrados en curso (pendientes y atendidos) o historial (finalizados y cancelados)<br>2. Computadoras de un laboratorio, con su imagen |
| Otros | 1. Mail al docente cuando cambia el estado de su requerimiento<br>2. Subida de imágenes de las computadoras<br>3. Docker compose y despliegue público |

# Instalación

## Con Docker (recomendado)

```bash
git clone https://github.com/facuduran31/backend-tpdsw.git
git clone https://github.com/facuduran31/frontend-tpdsw.git
cd backend-tpdsw
docker compose up --build
```

Abrir <http://localhost:8080>. Más detalle en [despliegue](docs/deploy.md).

## Sin Docker

Requisitos:
- Node 22 para la API;
- Node 18 para el front: es la versión que Angular 15 soporta oficialmente. Con versiones más nuevas también compila;
- MySQL 8, o Docker solo para la base.

```bash
# Base de datos (con Docker) en localhost:3318, con estructura y datos de demo
cd backend-tpdsw
docker compose up -d db
#   o, con un MySQL propio:  mysql -u root -p -e "CREATE DATABASE encargados" && mysql -u root -p encargados < db/init.sql

# API en http://localhost:3180
cp .env.example .env      # completar JWT_SECRET (y los datos de la base si no es la del compose)
npm install
npm start

# Front en http://localhost:4280 (otra terminal)
cd ../frontend-tpdsw
npm install
npm start
```

## Tests

```bash
npm test                    # unitarios
npm run test:integracion    # integración, con la base del compose levantada
```

Detalle y evidencia en [tests](docs/tests.md).

## Usuarios de demo

| Rol | Email | Contraseña |
|---|---|---|
| Encargado | `encargado@demo.com` | `salademo2026` |
| Docente | `docente@demo.com` | `salademo2026` |
| Docente | `docente2@demo.com` | `salademo2026` |

## Tecnologías

- **API**: Node.js, Express, Drizzle ORM sobre MySQL 8, JWT, bcrypt, zod, multer, nodemailer.
- **Tests**: Jest y supertest.
- **Front**: Angular 15, Angular Material, Bootstrap (tema Lux).
- **Infraestructura**: Docker compose, nginx y PM2.
