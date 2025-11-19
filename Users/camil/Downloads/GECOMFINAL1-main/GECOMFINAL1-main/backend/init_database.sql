-- Script de inicialización de la base de datos FRIDA INDUMENTARIA
-- Ejecutar este script en phpMyAdmin para crear las tablas

-- Usar la base de datos existente
USE frida_indumentaria;

-- Tabla de empleados
CREATE TABLE IF NOT EXISTS empleados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    puesto VARCHAR(50) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    direccion TEXT,
    telefono VARCHAR(20),
    email VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT DEFAULT 5,
    categoria VARCHAR(100),
    proveedor VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de ventas
CREATE TABLE IF NOT EXISTS ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_venta VARCHAR(20) UNIQUE NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cliente_id INT NULL,
    empleado_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    tipo ENUM('mostrador', 'online', 'mayorista') DEFAULT 'mostrador',
    estado ENUM('completada', 'pendiente', 'cancelada') DEFAULT 'completada',
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

-- Tabla de detalle de ventas
CREATE TABLE IF NOT EXISTS detalle_venta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Tabla de movimientos de caja
CREATE TABLE IF NOT EXISTS movimientos_caja (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tipo ENUM('ingreso', 'egreso', 'transferencia') NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    descripcion TEXT NOT NULL,
    empleado_id INT NOT NULL,
    venta_id INT NULL,
    FOREIGN KEY (empleado_id) REFERENCES empleados(id),
    FOREIGN KEY (venta_id) REFERENCES ventas(id)
);

-- Tabla de arqueos de caja
CREATE TABLE IF NOT EXISTS argueos_caja (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    empleado_id INT NOT NULL,
    monto_inicial DECIMAL(10,2) NOT NULL,
    monto_final DECIMAL(10,2) NOT NULL DEFAULT 0,
    ingresos DECIMAL(10,2) NOT NULL DEFAULT 0,
    egresos DECIMAL(10,2) NOT NULL DEFAULT 0,
    diferencia DECIMAL(10,2) NOT NULL DEFAULT 0,
    FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

-- Tabla de insumos
CREATE TABLE IF NOT EXISTS insumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    stock_actual INT NOT NULL DEFAULT 0,
    stock_minimo INT DEFAULT 5,
    unidad VARCHAR(20) DEFAULT 'unidad',
    precio_compra DECIMAL(10,2) NOT NULL DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de pedidos de insumos
CREATE TABLE IF NOT EXISTS pedidos_insumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    proveedor VARCHAR(200) NOT NULL,
    estado ENUM('pendiente', 'completado', 'en_transito', 'demorado') DEFAULT 'pendiente',
    fecha_esperada DATE,
    empleado_id INT NOT NULL,
    FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

-- Tabla de auditoria
CREATE TABLE IF NOT EXISTS auditoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tabla VARCHAR(100) NOT NULL,
    accion ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    registro_id INT NOT NULL,
    datos_anteriores JSON NULL,
    datos_nuevos JSON NULL,
    empleado_id INT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

-- Tabla de login/logout
CREATE TABLE IF NOT EXISTS loginout (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empleado_id INT NOT NULL,
    accion ENUM('login', 'logout') NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

-- Insertar datos de ejemplo
INSERT INTO empleados (nombre, apellido, dni, puesto, telefono, email) VALUES
('Juan', 'Pérez', '30111222', 'Vendedor', '+54 11 1234-5678', 'juan.perez@gecom.com'),
('María', 'García', '27333444', 'Administrador', '+54 11 2345-6789', 'maria.garcia@gecom.com'),
('Carlos', 'López', '32555666', 'Vendedor', '+54 11 3456-7890', 'carlos.lopez@gecom.com');

INSERT INTO clientes (dni, nombre, apellido, direccion, telefono, email) VALUES
('30111222', 'María', 'Gómez', 'Av. Siempre Viva 123', '1122334455', 'maria@example.com'),
('27333444', 'Carlos', 'Pérez', 'Calle Falsa 742', '1166677788', 'c.perez@example.com'),
('40122333', 'Lucia', 'Martínez', 'Rivadavia 250', '1144455566', 'lucia@example.com');

INSERT INTO productos (codigo, nombre, descripcion, precio, stock, categoria, proveedor) VALUES
('PN1001', 'Pantalón Cargo', 'Pantalón cargo de algodón, varios talles', 2500.00, 15, 'Pantalones', 'Textiles SA'),
('CM5002', 'Camisa Algodón', 'Camisa de algodón manga larga', 1800.00, 22, 'Camisas', 'Confecciones Del Sur'),
('JS2003', 'Jean Slim', 'Jean slim fit, varios talles', 3200.00, 8, 'Pantalones', 'Denim Factory'),
('BZ3001', 'Buzo Canguro', 'Buzo canguro con capucha', 2800.00, 12, 'Buzos', 'Urban Wear'),
('ZP4001', 'Zapatillas Deportivas', 'Zapatillas deportivas, varios números', 4500.00, 20, 'Calzado', 'Sport Zone');

INSERT INTO insumos (nombre, descripcion, stock_actual, stock_minimo, unidad, precio_compra) VALUES
('Etiquetas de precio', 'Etiquetas adhesivas para precios', 500, 100, 'unidad', 0.50),
('Bolsas medianas', 'Bolsas de plástico medianas', 200, 50, 'unidad', 2.00),
('Bolsas grandes', 'Bolsas de plástico grandes', 150, 30, 'unidad', 3.50),
('Papel de regalo', 'Papel de regalo varios diseños', 25, 10, 'rollo', 45.00);

-- Insertar algunos movimientos de caja iniciales
INSERT INTO movimientos_caja (tipo, monto, descripcion, empleado_id) VALUES
('ingreso', 1000.00, 'Apertura de caja', 1),
('egreso', 50.00, 'Compra de insumos', 1);

-- Insertar arqueo inicial
INSERT INTO argueos_caja (empleado_id, monto_inicial, monto_final, ingresos, egresos, diferencia) VALUES
(1, 0, 1000, 1000, 50, 0);

SELECT 'Base de datos inicializada correctamente' as resultado;