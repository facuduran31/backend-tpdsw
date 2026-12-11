# Despliegue

La aplicación se puede usar de dos formas:

- publicada en `https://tpdsw.duransystems.com`;
- levantada en cualquier PC con Docker compose.

## Con Docker compose

Requisitos: Docker con el plugin compose y Git.

```bash
# Los dos repos tienen que quedar uno al lado del otro
git clone https://github.com/facuduran31/backend-tpdsw.git
git clone https://github.com/facuduran31/frontend-tpdsw.git

cd backend-tpdsw
docker compose up --build
```

Cuando termina de levantar, se abre <http://localhost:8080> y se entra con los
[usuarios de demo](../README.md#usuarios-de-demo).

| Servicio | Imagen | Puerto en la PC | Qué hace |
|---|---|---|---|
| `db` | `mysql:8` | 3318 | Base de datos. La primera vez carga `db/init.sql` (estructura y datos de demo) |
| `backend` | `Dockerfile` de este repo (`node:22-alpine`) | 3180 | La API. Espera a que la base esté sana (`healthcheck`) antes de arrancar |
| `frontend` | `Dockerfile` del front (build con Node y servido con `nginx:alpine`) | 8080 | Sirve la app y deriva `/api/` y `/uploads/` al servicio `backend` |

```mermaid
flowchart LR
    PC[Navegador :8080] --> FE[frontend: nginx]
    FE -->|/api/, /uploads/| BE[backend: Node :3180]
    BE --> DB[(db: MySQL :3306)]
    DB --- V1[(volumen db_data)]
    BE --- V2[(volumen uploads_data)]
```

- **Volúmenes**: `db_data` guarda la base y `uploads_data` las imágenes subidas. Los datos sobreviven a `docker compose down` y a reconstruir las imágenes.
- **Volver a los datos de demo**: `docker compose down -v` borra los volúmenes; el próximo `up` carga `db/init.sql` otra vez.
- **Variables**: el compose ya trae los valores para correr en local. `JWT_SECRET` y las de mail (`MAIL_*`) se pueden pasar desde el entorno o desde un `.env` en la misma carpeta. Si no se configura el mail, la app funciona igual y no lo envía.
- **Solo la base** (para desarrollo o para los tests de integración): `docker compose up -d db`.

## Desarrollo sin Docker para la API

```bash
docker compose up -d db          # la base en localhost:3318
cp .env.example .env             # y completar JWT_SECRET
npm install
npm start                        # API en http://localhost:3180
```

El front se levanta con `npm start` en su repo (`http://localhost:4280`).

## Producción

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| CF[Cloudflare]
    CF --> NX[nginx del servidor]
    NX -->|/| ST[Front compilado en /var/www]
    NX -->|/api/, /uploads/| PM[API Node con PM2 :3180]
    PM --> MY[(MySQL 8 del servidor, base tpdsw)]
```

Corre en un servidor Linux (Ubuntu 24.04), sin Docker:

| Pieza | Cómo |
|---|---|
| Front | Se compila en la PC con `ng build` (configuración de producción: la API es relativa, `/api`) y se copia a una carpeta que sirve nginx |
| API | El código de este repo con `npm ci --omit=dev`, como proceso de **PM2**, que lo reinicia si se cae o si pasa de 150 MB de memoria. Escucha solo en `127.0.0.1:3180`: desde afuera se llega únicamente a través de nginx |
| Base | El MySQL 8 del servidor, con una base y un usuario propios (`tpdsw`), con permisos solo sobre esa base. Se cargó con `db/init.sql` |
| nginx | Un bloque por dominio: sirve el front (con `try_files` para las rutas de la SPA) y hace de proxy de `/api/` y `/uploads/` a la API |
| HTTPS | Certificado de Let's Encrypt (certbot) y Cloudflare adelante |
| Secretos | En el `.env` del servidor, que no está en el repo. Ahí va `NODE_ENV=production`: con eso, si falta `CORS_ORIGIN` la API no arranca |

Para actualizar:
1. `git pull` y `npm ci --omit=dev` en la carpeta de la API.
2. `pm2 restart tpdsw-api`.
3. Copiar el build nuevo del front.
