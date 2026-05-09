const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [
      ganadoDia,
      ganadoMes,
      serviciosPendientes,
      serviciosTerminados,
      clientes,
      vehiculos
    ] = await Promise.all([
      db.query("SELECT COALESCE(SUM(monto_pagado), 0)::numeric AS total FROM pagos WHERE fecha_pago = CURRENT_DATE"),
      db.query(
        `SELECT COALESCE(SUM(monto_pagado), 0)::numeric AS total
         FROM pagos
         WHERE DATE_TRUNC('month', fecha_pago) = DATE_TRUNC('month', CURRENT_DATE)`
      ),
      db.query("SELECT COUNT(*)::int AS total FROM servicios WHERE estado IN ('Pendiente', 'En proceso')"),
      db.query("SELECT COUNT(*)::int AS total FROM servicios WHERE estado = 'Terminado'"),
      db.query('SELECT COUNT(*)::int AS total FROM clientes'),
      db.query('SELECT COUNT(*)::int AS total FROM vehiculos')
    ]);

    res.render('reportes/index', {
      title: 'Reportes',
      reportes: {
        ganadoDia: ganadoDia.rows[0].total,
        ganadoMes: ganadoMes.rows[0].total,
        serviciosPendientes: serviciosPendientes.rows[0].total,
        serviciosTerminados: serviciosTerminados.rows[0].total,
        clientes: clientes.rows[0].total,
        vehiculos: vehiculos.rows[0].total
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar reportes');
  }
});

module.exports = router;
