const express = require('express');
const db = require('../db');

const router = express.Router();

async function getClientes() {
  const result = await db.query('SELECT id, nombre, dni FROM clientes ORDER BY nombre ASC');
  return result.rows;
}

router.get('/', async (req, res) => {
  const buscar = req.query.buscar || '';

  try {
    const result = await db.query(
      `SELECT v.*, c.nombre AS cliente_nombre, c.dni
       FROM vehiculos v
       JOIN clientes c ON c.id = v.cliente_id
       WHERE v.placa ILIKE $1
       ORDER BY v.id DESC`,
      [`%${buscar}%`]
    );
    res.render('vehiculos/index', { title: 'Vehiculos', vehiculos: result.rows, buscar });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al listar vehiculos');
  }
});

router.get('/nuevo', async (req, res) => {
  try {
    res.render('vehiculos/form', {
      title: 'Nuevo vehiculo',
      vehiculo: {},
      clientes: await getClientes(),
      action: '/vehiculos'
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar formulario');
  }
});

router.post('/', async (req, res) => {
  const { cliente_id, placa, marca, modelo, anio, color } = req.body;

  try {
    await db.query(
      'INSERT INTO vehiculos (cliente_id, placa, marca, modelo, anio, color) VALUES ($1, $2, $3, $4, $5, $6)',
      [cliente_id, placa.toUpperCase(), marca, modelo, anio || null, color]
    );
    res.redirect('/vehiculos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al crear vehiculo');
  }
});

router.get('/:id/editar', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM vehiculos WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Vehiculo no encontrado');
    res.render('vehiculos/form', {
      title: 'Editar vehiculo',
      vehiculo: result.rows[0],
      clientes: await getClientes(),
      action: `/vehiculos/${req.params.id}?_method=PUT`
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar vehiculo');
  }
});

router.put('/:id', async (req, res) => {
  const { cliente_id, placa, marca, modelo, anio, color } = req.body;

  try {
    await db.query(
      'UPDATE vehiculos SET cliente_id = $1, placa = $2, marca = $3, modelo = $4, anio = $5, color = $6 WHERE id = $7',
      [cliente_id, placa.toUpperCase(), marca, modelo, anio || null, color, req.params.id]
    );
    res.redirect('/vehiculos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al actualizar vehiculo');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM vehiculos WHERE id = $1', [req.params.id]);
    res.redirect('/vehiculos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al eliminar vehiculo');
  }
});

router.get('/:id/historial', async (req, res) => {
  try {
    const vehiculo = await db.query(
      `SELECT v.*, c.nombre AS cliente_nombre
       FROM vehiculos v
       JOIN clientes c ON c.id = v.cliente_id
       WHERE v.id = $1`,
      [req.params.id]
    );
    const servicios = await db.query(
      'SELECT * FROM servicios WHERE vehiculo_id = $1 ORDER BY fecha_ingreso DESC, id DESC',
      [req.params.id]
    );

    if (vehiculo.rows.length === 0) return res.status(404).send('Vehiculo no encontrado');

    res.render('vehiculos/historial', {
      title: 'Historial del vehiculo',
      vehiculo: vehiculo.rows[0],
      servicios: servicios.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar historial');
  }
});

module.exports = router;
