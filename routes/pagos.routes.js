const express = require('express');
const db = require('../db');

const router = express.Router();
const estadosPago = ['Pendiente', 'Parcial', 'Pagado'];

function calcularEstadoPago(montoTotal, montoPagado) {
  const total = Number(montoTotal) || 0;
  const pagado = Number(montoPagado) || 0;

  if (pagado <= 0) return 'Pendiente';
  if (pagado < total) return 'Parcial';
  return 'Pagado';
}

async function getServicios() {
  const result = await db.query(
    `SELECT s.id, s.total, v.placa, c.nombre AS cliente_nombre
     FROM servicios s
     JOIN vehiculos v ON v.id = s.vehiculo_id
     JOIN clientes c ON c.id = v.cliente_id
     ORDER BY s.id DESC`
  );
  return result.rows;
}

router.get('/', async (req, res) => {
  const pendientes = req.query.pendientes === '1';

  try {
    const result = await db.query(
      `SELECT p.*, s.estado AS servicio_estado, v.placa, c.nombre AS cliente_nombre
       FROM pagos p
       JOIN servicios s ON s.id = p.servicio_id
       JOIN vehiculos v ON v.id = s.vehiculo_id
       JOIN clientes c ON c.id = v.cliente_id
       ${pendientes ? "WHERE p.estado_pago <> 'Pagado'" : ''}
       ORDER BY p.fecha_pago DESC, p.id DESC`
    );
    res.render('pagos/index', { title: 'Pagos', pagos: result.rows, pendientes });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al listar pagos');
  }
});

router.get('/nuevo', async (req, res) => {
  try {
    res.render('pagos/form', {
      title: 'Nuevo pago',
      pago: {},
      servicios: await getServicios(),
      estadosPago,
      action: '/pagos'
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar formulario');
  }
});

router.post('/', async (req, res) => {
  const { servicio_id, monto_total, monto_pagado, fecha_pago } = req.body;
  const estadoPago = calcularEstadoPago(monto_total, monto_pagado);

  try {
    await db.query(
      `INSERT INTO pagos (servicio_id, monto_total, monto_pagado, estado_pago, fecha_pago)
       VALUES ($1, $2, $3, $4, $5)`,
      [servicio_id, monto_total || 0, monto_pagado || 0, estadoPago, fecha_pago || new Date()]
    );
    res.redirect('/pagos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al registrar pago');
  }
});

router.get('/:id/editar', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM pagos WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Pago no encontrado');
    res.render('pagos/form', {
      title: 'Editar pago',
      pago: result.rows[0],
      servicios: await getServicios(),
      estadosPago,
      action: `/pagos/${req.params.id}?_method=PUT`
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar pago');
  }
});

router.put('/:id', async (req, res) => {
  const { servicio_id, monto_total, monto_pagado, fecha_pago } = req.body;
  const estadoPago = calcularEstadoPago(monto_total, monto_pagado);

  try {
    await db.query(
      `UPDATE pagos
       SET servicio_id = $1, monto_total = $2, monto_pagado = $3, estado_pago = $4, fecha_pago = $5
       WHERE id = $6`,
      [servicio_id, monto_total || 0, monto_pagado || 0, estadoPago, fecha_pago, req.params.id]
    );
    res.redirect('/pagos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al actualizar pago');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM pagos WHERE id = $1', [req.params.id]);
    res.redirect('/pagos');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al eliminar pago');
  }
});

module.exports = router;
