# Modelo de datos (DER)

Base MySQL 8. El esquema está en [`db/init.sql`](../db/init.sql) y su espejo para el ORM en
[`src/database/schema.js`](../src/database/schema.js) (Drizzle).

```mermaid
erDiagram
    USUARIO ||--o{ REQUERIMIENTO : "pide (docente)"
    USUARIO |o--o{ REQUERIMIENTO : "atiende (encargado)"
    LABORATORIO |o--o{ REQUERIMIENTO : "se asigna a"
    LABORATORIO ||--o{ COMPUTADORA : "tiene"
    COMPUTADORA ||--o{ COMPUTADORA_MAQUINAVIRTUAL : "tiene instalada"
    MAQUINAVIRTUAL ||--o{ COMPUTADORA_MAQUINAVIRTUAL : "está instalada en"

    USUARIO {
        varchar legajo PK
        varchar nombre
        varchar apellido
        varchar email
        varchar password "hash bcrypt"
        varchar tipoUsuario "Docente o Encargado"
    }
    LABORATORIO {
        int idLaboratorio PK
        varchar nombreLaboratorio
    }
    COMPUTADORA {
        int idComputadora PK
        varchar procesador
        varchar descripcionRam
        varchar descripcionAlmacenamiento
        int Laboratorio_idLaboratorio FK "ON DELETE CASCADE"
        varchar imagen "ruta en uploads/"
    }
    MAQUINAVIRTUAL {
        int idMaquinaVirtual PK
        varchar sistemaOperativo
        varchar materias
        varchar programas
    }
    COMPUTADORA_MAQUINAVIRTUAL {
        int idComputadora PK, FK
        int idMaquinaVirtual PK, FK
    }
    REQUERIMIENTO {
        int idRequerimiento PK
        varchar tipoRequerimiento "Reserva de laboratorio u Otro"
        varchar estado "Pendiente, Atendido, Finalizado, Cancelado"
        varchar legajoDocente FK
        varchar legajoEncargado FK
        int idLaboratorio FK
        varchar materia
        varchar tipoReserva "Anual, Cuatrimestral, Por fecha"
        date fechaInicio
        date fechaFin
        time horaInicio
        time horaFin
        varchar descripcion
        varchar comentarioEncargado
        tinyint hdmi
        tinyint vga
        tinyint mouse
        int zapatilla
        int proyector
    }
    FILES {
        int id PK
        varchar imagen
        varchar nombre
        datetime fecha_creacion
    }
```

## Clases de negocio y relaciones

| Entidad | Qué representa | Relaciones |
|---|---|---|
| Usuario | Docente o encargado de la sala; `tipoUsuario` define el nivel de acceso | Un docente pide muchos requerimientos; un encargado atiende muchos |
| Laboratorio | Salón con computadoras | Tiene muchas computadoras (si se borra el laboratorio, se borran sus computadoras); puede asignarse a muchos requerimientos |
| Computadora | Equipo de escritorio de un laboratorio | Pertenece a un laboratorio (**CRUD dependiente**); tiene varias máquinas virtuales |
| Máquina virtual | Imagen con sistema operativo y programas para ciertas materias | Puede estar en muchas computadoras (relación N a N por `computadora_maquinavirtual`) |
| Requerimiento | Pedido de un docente: reserva de laboratorio con recursos (HDMI, VGA, mouse, zapatilla, proyector) u otro pedido | Pertenece a un docente (**CRUD dependiente**), lo atiende un encargado y puede tener un laboratorio asignado |

`files` es una tabla de apoyo: registra las imágenes subidas de las computadoras. No es una clase de
negocio y no tiene claves foráneas; la computadora guarda la ruta de su imagen en `imagen`.

`requerimiento.idLaboratorio` no tiene `ON DELETE CASCADE`: un laboratorio con requerimientos
asignados no se puede borrar, para no perder el historial de reservas.
