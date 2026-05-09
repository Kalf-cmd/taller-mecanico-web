# taller-mecanico-web

Aplicacion web sencilla para administrar un taller mecanico donde trabaja un solo mecanico.

## Tecnologias

- Node.js
- Express
- PostgreSQL
- EJS
- HTML, CSS y JavaScript
- bcrypt
- express-session

## Usuario administrador inicial

- Correo: `admin@taller.com`
- Contrasena: `admin123`

El usuario se crea automaticamente al iniciar el servidor si no existe.

## Ejecutar en local

1. Instala dependencias:

```bash
npm install
```

2. Crea una base de datos PostgreSQL.

3. Copia `.env.example` a `.env` y coloca tus valores:

```env
DATABASE_URL=postgresql://usuario:password@localhost:5432/taller_mecanico
SESSION_SECRET=un_secreto_largo
NODE_ENV=development
PORT=3000
```

4. Inicia el servidor:

```bash
npm run dev
```

La aplicacion crea las tablas usando `schema.sql` al arrancar.

## Crear la base de datos en Render

1. Entra a Render y crea un nuevo servicio de tipo PostgreSQL.
2. Asigna un nombre, por ejemplo `taller-mecanico-db`.
3. Elige la region y el plan que usaras.
4. Cuando Render termine de crearla, copia el valor de `External Database URL` o `Internal Database URL`.
5. Usa esa URL como variable `DATABASE_URL` en el Web Service.

## Crear el Web Service en Render

1. Sube este proyecto a GitHub.
2. En Render, crea un nuevo `Web Service`.
3. Conecta el repositorio.
4. Configura:

- Build Command: `npm install`
- Start Command: `npm start`

5. Agrega las variables de entorno.

## Variables de entorno en Render

```env
DATABASE_URL=postgresql://...
SESSION_SECRET=coloca_un_texto_largo_y_seguro
NODE_ENV=production
PORT=10000
```

Render suele asignar `PORT` automaticamente. Si Render ya la define, no hace falta crearla manualmente.

## Estructura

```text
taller-mecanico-web/
|-- server.js
|-- package.json
|-- .env.example
|-- db.js
|-- schema.sql
|-- routes/
|-- views/
|-- public/
|-- middleware/
```

## Modulos incluidos

- Login con sesiones y password encriptada.
- Clientes: listar, crear, editar, eliminar y buscar por nombre o DNI.
- Vehiculos: listar, crear, editar, eliminar, buscar por placa y ver dueno.
- Servicios: listar, crear, editar, eliminar, cambiar estado y ver historial por vehiculo.
- Pagos: registrar, editar, eliminar, filtrar pendientes y calcular saldo.
- Reportes: total ganado por dia, total ganado por mes, servicios pendientes, servicios terminados, clientes y vehiculos registrados.
