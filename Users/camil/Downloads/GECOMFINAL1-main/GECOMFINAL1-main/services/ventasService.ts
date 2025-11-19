import { apiClient } from './api';
import { DetalleVenta, Venta } from './types';

export interface NuevaVenta {
  cliente_id?: number;
  empleado_id: number;
  tipo: 'mostrador' | 'online' | 'mayorista';
  items: Array<{
    producto_id: number;
    cantidad: number;
    precio_unitario: number;
  }>;
}

export interface VentaCompleta extends Venta {
  cliente?: any;
  empleado?: any;
  detalles: Array<DetalleVenta & { producto?: any }>;
}

export class VentasService {
  static async getAllVentas(): Promise<VentaCompleta[]> {
    const response = await apiClient.get('/ventas');
    return response.data;
  }

  static async getVentaById(id: number): Promise<VentaCompleta> {
    const response = await apiClient.get(`/ventas/${id}`);
    return response.data;
  }

  static async getVentasByFecha(fechaDesde: string, fechaHasta?: string): Promise<VentaCompleta[]> {
    let url = `/ventas/fecha/${fechaDesde}`;
    if (fechaHasta) {
      url += `?hasta=${fechaHasta}`;
    }
    const response = await apiClient.get(url);
    return response.data;
  }

  static async getVentasByEmpleado(empleadoId: number): Promise<VentaCompleta[]> {
    const response = await apiClient.get(`/ventas/empleado/${empleadoId}`);
    return response.data;
  }

  static async getVentasByCliente(clienteId: number): Promise<VentaCompleta[]> {
    const response = await apiClient.get(`/ventas/cliente/${clienteId}`);
    return response.data;
  }

  static async createVenta(venta: NuevaVenta): Promise<VentaCompleta> {
    const response = await apiClient.post('/ventas', venta);
    return response.data;
  }

  static async anularVenta(id: number): Promise<VentaCompleta> {
    const response = await apiClient.patch(`/ventas/${id}/anular`);
    return response.data;
  }

  static async getEstadisticasVentas(periodo: 'dia' | 'semana' | 'mes' = 'mes'): Promise<{
    total_ventas: number;
    total_monto: number;
    promedio_por_venta: number;
    ventas_por_tipo: Record<string, number>;
  }> {
    const response = await apiClient.get(`/ventas/estadisticas?periodo=${periodo}`);
    return response.data;
  }
}

export default VentasService;