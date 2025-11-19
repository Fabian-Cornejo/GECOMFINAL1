-- Script para crear las tablas de pedidos de insumos

-- Crear tabla de pedidos_insumos si no existe
CREATE TABLE IF NOT EXISTS pedidos_insumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    insumo_id INT NOT NULL,
    empleado_id INT NOT NULL,
    cantidad_solicitada INT NOT NULL,
    fecha_pedido DATE NOT NULL,
    estado ENUM('pendiente', 'aprobado', 'rechazado', 'completado') DEFAULT 'pendiente',
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (insumo_id) REFERENCES insumos(id_insumo) ON DELETE CASCADE,
    FOREIGN KEY (empleado_id) REFERENCES empleados(id) ON DELETE CASCADE
);

-- Datos de ejemplo para pedidos_insumos
INSERT INTO pedidos_insumos (insumo_id, empleado_id, cantidad_solicitada, fecha_pedido, estado, observaciones) VALUES
(1, 1, 200, '2024-11-15', 'pendiente', 'Hilo blanco para camisas'),
(2, 1, 100, '2024-11-10', 'aprobado', 'Etiquetas urgentes para nueva colección'),
(3, 2, 30, '2024-11-12', 'completado', 'Metros adicionales para pantalones'),
(4, 1, 10, '2024-11-18', 'pendiente', 'Stock crítico de tijeras'),
(5, 2, 300, '2024-11-05', 'rechazado', 'Bolsas para empaque navideño');

SHOW TABLES;
DESCRIBE pedidos_insumos;