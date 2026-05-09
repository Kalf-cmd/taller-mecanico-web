CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  correo VARCHAR(120) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  dni VARCHAR(20) UNIQUE NOT NULL,
  celular VARCHAR(30),
  direccion TEXT,
  fecha_registro DATE DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS vehiculos (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  placa VARCHAR(20) UNIQUE NOT NULL,
  marca VARCHAR(80) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  anio INTEGER,
  color VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS servicios (
  id SERIAL PRIMARY KEY,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  fecha_ingreso DATE DEFAULT CURRENT_DATE,
  problema_reportado TEXT NOT NULL,
  diagnostico TEXT,
  trabajo_realizado TEXT,
  costo_mano_obra NUMERIC(10, 2) DEFAULT 0,
  costo_repuestos NUMERIC(10, 2) DEFAULT 0,
  total NUMERIC(10, 2) GENERATED ALWAYS AS (costo_mano_obra + costo_repuestos) STORED,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  CONSTRAINT servicios_estado_check CHECK (estado IN ('Pendiente', 'En proceso', 'Terminado', 'Entregado'))
);

CREATE TABLE IF NOT EXISTS pagos (
  id SERIAL PRIMARY KEY,
  servicio_id INTEGER NOT NULL REFERENCES servicios(id) ON DELETE CASCADE,
  monto_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  monto_pagado NUMERIC(10, 2) NOT NULL DEFAULT 0,
  saldo NUMERIC(10, 2) GENERATED ALWAYS AS (monto_total - monto_pagado) STORED,
  estado_pago VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  fecha_pago DATE DEFAULT CURRENT_DATE,
  CONSTRAINT pagos_estado_check CHECK (estado_pago IN ('Pendiente', 'Parcial', 'Pagado'))
);

CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre);
CREATE INDEX IF NOT EXISTS idx_clientes_dni ON clientes(dni);
CREATE INDEX IF NOT EXISTS idx_vehiculos_placa ON vehiculos(placa);
CREATE INDEX IF NOT EXISTS idx_servicios_estado ON servicios(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_estado ON pagos(estado_pago);
