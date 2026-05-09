const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const methodOverride = require('method-override');
const bcrypt = require('bcrypt');
require('dotenv').config();

const db = require('./db');
const { requireAuth } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    store: new PgSession({
      pool: db.pool,
      createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET || 'dev_secret_cambiar',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 8,
      secure: process.env.NODE_ENV === 'production'
    }
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.error = null;
  res.locals.success = null;
  res.locals.formatMoney = (value) => `S/ ${Number(value || 0).toFixed(2)}`;
  res.locals.formatDate = (value) => {
    if (!value) return '';
    return new Date(value).toISOString().slice(0, 10);
  };
  next();
});

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  await db.query(schema);

  const adminEmail = 'admin@taller.com';
  const adminPassword = 'admin123';
  const adminExists = await db.query('SELECT id FROM usuarios WHERE correo = $1', [adminEmail]);

  if (adminExists.rows.length === 0) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await db.query('INSERT INTO usuarios (correo, password_hash) VALUES ($1, $2)', [
      adminEmail,
      passwordHash
    ]);
    console.log('Usuario administrador inicial creado: admin@taller.com / admin123');
  }
}

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }

  return res.redirect('/login');
});

app.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const [clientes, vehiculos, pendientes, terminados, pagosPendientes] = await Promise.all([
      db.query('SELECT COUNT(*)::int AS total FROM clientes'),
      db.query('SELECT COUNT(*)::int AS total FROM vehiculos'),
      db.query("SELECT COUNT(*)::int AS total FROM servicios WHERE estado IN ('Pendiente', 'En proceso')"),
      db.query("SELECT COUNT(*)::int AS total FROM servicios WHERE estado = 'Terminado'"),
      db.query("SELECT COALESCE(SUM(saldo), 0)::numeric AS total FROM pagos WHERE estado_pago <> 'Pagado'")
    ]);

    res.render('dashboard', {
      title: 'Panel principal',
      stats: {
        clientes: clientes.rows[0].total,
        vehiculos: vehiculos.rows[0].total,
        pendientes: pendientes.rows[0].total,
        terminados: terminados.rows[0].total,
        pagosPendientes: pagosPendientes.rows[0].total
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar el dashboard');
  }
});

app.use('/', require('./routes/auth.routes'));
app.use('/clientes', requireAuth, require('./routes/clientes.routes'));
app.use('/vehiculos', requireAuth, require('./routes/vehiculos.routes'));
app.use('/servicios', requireAuth, require('./routes/servicios.routes'));
app.use('/pagos', requireAuth, require('./routes/pagos.routes'));
app.use('/reportes', requireAuth, require('./routes/reportes.routes'));

app.use((req, res) => {
  res.status(404).render('404', { title: 'Pagina no encontrada' });
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor iniciado en puerto ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('No se pudo inicializar la base de datos:', error);
    process.exit(1);
  });
