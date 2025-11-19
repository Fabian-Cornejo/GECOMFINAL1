-- Script para eliminar todas las claves foráneas de la base de datos frida indumentaria
-- Ejecutar este script en phpMyAdmin

USE `frida indumentaria`;

-- Obtener información de todas las claves foráneas
-- (Ejecuta esta consulta primero para ver qué claves foráneas tienes)
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE 
    REFERENCED_TABLE_SCHEMA = 'frida indumentaria'
    AND REFERENCED_TABLE_NAME IS NOT NULL;

-- Comandos para eliminar claves foráneas más comunes
-- Ajusta los nombres según lo que veas en la consulta anterior

-- Eliminar claves foráneas de la tabla empleados
ALTER TABLE `empleados` DROP FOREIGN KEY IF EXISTS `fk_id_login`;

-- Eliminar claves foráneas de la tabla ventas  
ALTER TABLE `ventas` DROP FOREIGN KEY IF EXISTS `fk_ventas_cliente`;
ALTER TABLE `ventas` DROP FOREIGN KEY IF EXISTS `fk_ventas_empleado`;

-- Eliminar claves foráneas de la tabla detalle_venta
ALTER TABLE `detalle_venta` DROP FOREIGN KEY IF EXISTS `fk_detalle_producto`;
ALTER TABLE `detalle_venta` DROP FOREIGN KEY IF EXISTS `fk_detalle_venta`;

-- Eliminar claves foráneas de la tabla movimientos_caja
ALTER TABLE `movimientos_caja` DROP FOREIGN KEY IF EXISTS `fk_movimientos_empleado`;
ALTER TABLE `movimientos_caja` DROP FOREIGN KEY IF EXISTS `fk_movimientos_venta`;

-- Eliminar claves foráneas de la tabla arqueos_caja
ALTER TABLE `arqueos_caja` DROP FOREIGN KEY IF EXISTS `fk_arqueos_empleado`;

-- Eliminar claves foráneas de la tabla pedidos_insumos
ALTER TABLE `pedidos_insumos` DROP FOREIGN KEY IF EXISTS `fk_pedidos_empleado`;

-- Eliminar claves foráneas de la tabla auditoria
ALTER TABLE `auditoria` DROP FOREIGN KEY IF EXISTS `fk_auditoria_empleado`;

-- Si hay más claves foráneas, agrega aquí los comandos siguiendo el patrón:
-- ALTER TABLE `nombre_tabla` DROP FOREIGN KEY IF EXISTS `nombre_clave_foranea`;

-- Verificar que todas las claves foráneas fueron eliminadas
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE 
    REFERENCED_TABLE_SCHEMA = 'frida indumentaria'
    AND REFERENCED_TABLE_NAME IS NOT NULL;