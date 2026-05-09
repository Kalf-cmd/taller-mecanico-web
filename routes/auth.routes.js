const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const { redirectIfAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('login', { title: 'Iniciar sesion', error: null });
});

router.post('/login', redirectIfAuthenticated, async (req, res) => {
  const { correo, password } = req.body;

  try {
    const result = await db.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).render('login', {
        title: 'Iniciar sesion',
        error: 'Correo o contrasena incorrectos'
      });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).render('login', {
        title: 'Iniciar sesion',
        error: 'Correo o contrasena incorrectos'
      });
    }

    req.session.user = {
      id: user.id,
      correo: user.correo
    };

    const returnTo = req.session.returnTo || '/dashboard';
    delete req.session.returnTo;
    return res.redirect(returnTo);
  } catch (error) {
    console.error(error);
    return res.status(500).render('login', {
      title: 'Iniciar sesion',
      error: 'Error al iniciar sesion'
    });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
