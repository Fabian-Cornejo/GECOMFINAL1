-- Tabla para registrar todos los movimientos de caja (ingresos y egresos)
CREATE TABLE IF NOT EXISTS movimientos_caja (
  id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
  fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
  tipo_movimiento ENUM('ingreso', 'egreso') NOT NULL,
  concepto VARCHAR(255) NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  id_empleado INT NOT NULL,
  id_venta INT NULL, -- Si el movimiento viene de una venta
  observaciones TEXT NULL,
  FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado),
  FOREIGN KEY (id_venta) REFERENCES ventas(id_venta)
);

-- Insertar algunos movimientos de ejemplo
INSERT INTO movimientos_caja (tipo_movimiento, concepto, monto, id_empleado, observaciones) VALUES 
('ingreso', 'Apertura de caja', 10000.00, 1, 'Fondo inicial del día'),
('ingreso', 'Venta productos', 2500.00, 1, 'Venta realizada por sistema');