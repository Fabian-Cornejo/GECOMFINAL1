// Tipos TypeScript para las entidades de la base de datos

export interface Cliente {
  id: number;
  dni: string;
  nombre: string;
  apellido: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  fecha_registro?: string;
  activo?: boolean;
}

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
  proveedor?: string;
  activo?: boolean;
}

export interface Empleado {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  puesto: string;
  telefono?: string;
  email?: string;
  activo?: boolean;
}

export interface Venta {
  id: number;
  numero_venta: string;
  fecha: string;
  cliente_id?: number;
  empleado_id: number;
  total: number;
  tipo: 'mostrador' | 'online' | 'mayorista';
  estado: 'completada' | 'pendiente' | 'cancelada';
}

export interface DetalleVenta {
  id: number;
  venta_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface MovimientoCaja {
  id: number;
  fecha: string;
  tipo: 'ingreso' | 'egreso' | 'transferencia';
  monto: number;
  descripcion: string;
  empleado_id: number;
  venta_id?: number;
}

export interface ArqueoCaja {
  id: number;
  fecha: string;
  empleado_id: number;
  monto_inicial: number;
  monto_final: number;
  ingresos: number;
  egresos: number;
  diferencia: number;
}

export interface PedidoInsumo {
  id: number;
  fecha_pedido: string;
  proveedor: string;
  estado: 'pendiente' | 'completado' | 'en_transito' | 'demorado';
  fecha_esperada: string;
  empleado_id: number;
}

export interface Insumo {
  id: number;
  nombre: string;
  descripcion: string;
  cantidad: number;
  minimo_stock: number;
}

export interface Pedido {
  id_pedido?: number;
  id_empleado: number;
  fecha: string;
  estado: number; // 0 = pendiente, 1 = aprobado, etc.
  pedido: number; // cantidad solicitada
  id_producto: number; // id del insumo
}

export interface PedidoCarrito {
  insumo: Insumo;
  cantidad: number;
}

export interface PedidoCompleto {
  id_pedido: number;
  id_empleado: number;
  fecha: string;
  estado: number;
  cantidad_solicitada: number;
  insumo_nombre: string;
  empleado_nombre: string;
}