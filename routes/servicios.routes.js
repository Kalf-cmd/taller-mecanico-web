const express = require('express');
const db = require('../db');

const router = express.Router();
const estados = ['Pendiente', 'En proceso', 'Terminado', 'Entregado'];

async function getVehiculos() {
  const result = await db.query(
    `SELECT v.id, v.placa, v.marca, v.modelo, c.nombre AS cliente_nombre
     FROM vehiculos v
     JOIN clientes c ON c.id = v.cliente_id
     ORDER BY v.placa ASC`
  );
  return result.rows;
}

router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, v.placa, v.marca, v.modelo, c.nombre AS cliente_nombre
       FROM servicios s
       JOIN vehiculos v ON v.id = s.vehiculo_id
       JOIN clientes c ON c.id = v.cliente_id
       ORDER BY s.fecha_ingreso DESC, s.id DESC`
    );
    res.render('servicios/index', { title: 'Servicios', servicios: result.rows, estados });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al listar servicios');
  }
});

router.get('/nuevo', async (req, res) => {
  try {
    res.render('servicios/form', {
      title: 'Nuevo servicio',
      servicio: { estado: 'Pendiente' },
      vehiculos: await getVehiculos(),
      estados,
      action: '/servicios'
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar formulario');
  }
});

router.post('/', async (req, res) => {
  const {
    vehiculo_id,
    fecha_ingreso,
    problema_reportado,
    diagnostico,
    trabajo_realizado,
    costo_mano_obra,
    costo_repuestos,
    estado
  } = req.body;

  try {
    await db.query(
      `INSERT INTO servicios
       (vehiculo_id, fecha_ingreso, problema_reportado, diagnostico, trabajo_realizado, costo_mano_obra, costo_repuestos, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        vehiculo_id,
        fecha_ingreso || new Date(),
        problema_reportado,
        diagnostico,
        trabajo_realizado,
        costo_mano_obra || 0,
        costo_repuestos || 0,
        estado
      ]
    );
    res.redirect('/servicios');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al crear servicio');
  }
});

router.get('/:id/editar', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM servicios WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Servicio no encontrado');
    res.render('servicios/form', {
      title: 'Editar servicio',
      servicio: result.rows[0],
      vehiculos: await getVehiculos(),
      estados,
      action: `/servicios/${req.params.id}?_method=PUT`
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar servicio');
  }
});

router.put('/:id', async (req, res) => {
  const {
    vehiculo_id,
    fecha_ingreso,
    problema_reportado,
    diagnostico,
    trabajo_realizado,
    costo_mano_obra,
    costo_repuestos,
    estado
  } = req.body;

  try {
    await db.query(
      `UPDATE servicios
       SET vehiculo_id = $1, fecha_ingreso = $2, problema_reportado = $3, diagnostico = $4,
           trabajo_realizado = $5, costo_mano_obra = $6, costo_repuestos = $7, estado = $8
       WHERE id = $9`,
      [
        vehiculo_id,
        fecha_ingreso,
        problema_reportado,
        diagnostico,
        trabajo_realizado,
        costo_mano_obra || 0,
        costo_repuestos || 0,
        estado,
        req.params.id
      ]
    );
    res.redirect('/servicios');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al actualizar servicio');
  }
});

router.patch('/:id/estado', async (req, res) => {
  try {
    await db.query('UPDATE servicios SET estado = $1 WHERE id = $2', [req.body.estado, req.params.id]);
    res.redirect('/servicios');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cambiar estado');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM servicios WHERE id = $1', [req.params.id]);
    res.redirect('/servicios');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al eliminar servicio');
  }
});

module.exports = router;
