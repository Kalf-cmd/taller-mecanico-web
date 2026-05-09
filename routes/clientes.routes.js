const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const buscar = req.query.buscar || '';

  try {
    const result = await db.query(
      `SELECT * FROM clientes
       WHERE nombre ILIKE $1 OR dni ILIKE $1
       ORDER BY id DESC`,
      [`%${buscar}%`]
    );
    res.render('clientes/index', { title: 'Clientes', clientes: result.rows, buscar });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al listar clientes');
  }
});

router.get('/nuevo', (req, res) => {
  res.render('clientes/form', { title: 'Nuevo cliente', cliente: {}, action: '/clientes' });
});

router.post('/', async (req, res) => {
  const { nombre, dni, celular, direccion } = req.body;

  try {
    await db.query(
      'INSERT INTO clientes (nombre, dni, celular, direccion) VALUES ($1, $2, $3, $4)',
      [nombre, dni, celular, direccion]
    );
    res.redirect('/clientes');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al crear cliente');
  }
});

router.get('/:id/editar', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM clientes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Cliente no encontrado');
    res.render('clientes/form', {
      title: 'Editar cliente',
      cliente: result.rows[0],
      action: `/clientes/${req.params.id}?_method=PUT`
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar cliente');
  }
});

router.put('/:id', async (req, res) => {
  const { nombre, dni, celular, direccion } = req.body;

  try {
    await db.query(
      'UPDATE clientes SET nombre = $1, dni = $2, celular = $3, direccion = $4 WHERE id = $5',
      [nombre, dni, celular, direccion, req.params.id]
    );
    res.redirect('/clientes');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al actualizar cliente');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM clientes WHERE id = $1', [req.params.id]);
    res.redirect('/clientes');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al eliminar cliente');
  }
});

module.exports = router;
