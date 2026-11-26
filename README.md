# Cuphead API

Aplicación completa (backend + frontend) con temática del videojuego Cuphead: un catálogo de personajes con usuarios, comentarios y panel de administración.

## Tecnologías

- **Backend:** Node.js, Express, MySQL (`mysql2`), JWT para autenticación, bcrypt para contraseñas y Multer para subir imágenes.
- **Frontend:** Ionic + Angular (TypeScript).
- **Base de datos:** MySQL. El script de las tablas `users`, `personaje` y `comentarios` está en `actores.sql`.

## Qué hace

- Registro e inicio de sesión de usuarios con token JWT.
- Catálogo de personajes: listar, buscar por nombre y ver detalle.
- Alta, edición y borrado de personajes con imagen (solo usuarios autenticados).
- Comentarios por personaje.
- Paneles separados para administrador y usuario.

## Endpoints principales

| Método | Ruta | Protegida |
|---|---|---|
| POST | `/api/usuarios/register` | No |
| POST | `/api/usuarios/login` | No |
| GET | `/api/personajes/getall` | No |
| GET | `/api/personajes/buscar/:nombre` | No |
| POST | `/api/personajes/save` | Sí (JWT) |
| PUT | `/api/personajes/update/:id` | Sí (JWT) |
| DELETE | `/api/personajes/delete/:id` | Sí (JWT) |
| GET | `/api/comentarios/:idpersonaje` | Sí (JWT) |

## Cómo correrlo

1. Importa `actores.sql` en MySQL.
2. Backend:
   ```
   cd cuphead-backend
   npm install
   node index.js
   ```
   Antes de arrancar, copia `cuphead-backend/.env.example` como `cuphead-backend/.env` y llena los datos de conexión a MySQL y la clave `JWT_SECRET`.
3. Frontend:
   ```
   cd Cuphead-frontend
   npm install
   ionic serve
   ```

## Seguridad

- Las contraseñas se guardan cifradas con bcrypt.
- La clave secreta de JWT se lee de la variable de entorno `JWT_SECRET`; no está escrita en el código.
- El archivo `.env` está en `.gitignore`, así que no se sube al repositorio. `.env.example` muestra qué variables hacen falta.
