// Servicios principales
export { default as CajaService } from './cajaService';
export { default as ClientesService } from './clientesService';
export { EmpleadosService } from './empleadosService';
export { InsumosService } from './insumosService';
export { default as ProductosService } from './productosService';
export { default as VentasService } from './ventasService';

// Configuración de API
export { default as apiClient } from './api';

// Tipos
export * from './types';

// Re-exportar tipos específicos de servicios
export type { NuevoMovimiento } from './cajaService';
export type { NuevaVenta, VentaCompleta } from './ventasService';

