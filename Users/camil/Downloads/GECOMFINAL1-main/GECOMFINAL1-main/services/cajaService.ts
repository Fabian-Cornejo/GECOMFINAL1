import { apiClient } from './api';
import { ArqueoCaja, MovimientoCaja } from './types';

export interface NuevoMovimiento {
  tipo: 'ingreso' | 'egreso' | 'transferencia';
  monto: number;
  descripcion: string;
  empleado_id: number;
  venta_id?: number;
}

export class CajaService {
  static async getMovimientosCaja(fecha?: string): Promise<MovimientoCaja[]> {
    let url = '/caja/movimientos';
    if (fecha) {
      url += `?fecha=${fecha}`;
    }
    const response = await apiClient.get(url);
    return response.data;
  }

  static async getArqueosCaja(): Promise<any[]> {
    const response = await apiClient.get('/caja/arqueos');
    return response.data;
  }

  static async getResumenCaja(): Promise<{
    monto_inicial: number;
    monto_actual: number;
    ingresos: number;
    egresos: number;
    transferencias: number;
    ultimo_arqueo: any;
  }> {
    const response = await apiClient.get('/caja/resumen');
    return response.data;
  }

  static async addMovimientoCaja(movimiento: NuevoMovimiento): Promise<MovimientoCaja> {
    const response = await apiClient.post('/caja/movimientos', movimiento);
    return response.data;
  }

  // Registrar venta en caja (movimiento de ingreso) - Versión simplificada
  static async registrarVenta(monto: number, empleadoId: number, ventaId?: number): Promise<any> {
    try {
      console.log('🔄 Intentando registrar venta en caja:', { monto, empleadoId, ventaId });
      
      const movimiento: NuevoMovimiento = {
        tipo: 'ingreso',
        monto: monto,
        descripcion: `Venta ${ventaId ? `#${ventaId}` : 'mostrador'} - Total: $${monto.toLocaleString()}`,
        empleado_id: empleadoId,
        venta_id: ventaId
      };

      console.log('📤 Enviando a backend:', movimiento);
      const response = await apiClient.post('/caja/movimientos', movimiento);
      console.log('✅ Respuesta exitosa:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error registrando venta en caja:', error);
      
      // Log más detallado del error
      if (error.response) {
        console.error('📊 Status:', error.response.status);
        console.error('📄 Data:', error.response.data);
      } else if (error.request) {
        console.error('📡 Sin respuesta del servidor');
      } else {
        console.error('⚙️ Error de configuración:', error.message);
      }
      
      throw error;
    }
  }

  static async getEstadoCaja(fecha?: string): Promise<{
    monto_inicial: number;
    total_ingresos: number;
    total_egresos: number;
    total_transferencias: number;
    monto_actual: number;
  }> {
    let url = '/caja/estado';
    if (fecha) {
      url += `?fecha=${fecha}`;
    }
    const response = await apiClient.get(url);
    return response.data;
  }

  static async iniciarArqueo(empleadoId: number): Promise<ArqueoCaja> {
    const response = await apiClient.post('/caja/arqueo', { empleado_id: empleadoId });
    return response.data;
  }

  static async finalizarArqueo(arqueoId: number, montoFinal: number): Promise<ArqueoCaja> {
    const response = await apiClient.patch(`/caja/arqueo/${arqueoId}`, { monto_final: montoFinal });
    return response.data;
  }

  static async getArqueos(fecha?: string): Promise<ArqueoCaja[]> {
    let url = '/caja/arqueos';
    if (fecha) {
      url += `?fecha=${fecha}`;
    }
    const response = await apiClient.get(url);
    return response.data;
  }

  static async getUltimoArqueo(): Promise<ArqueoCaja | null> {
    const response = await apiClient.get('/caja/arqueo/ultimo');
    return response.data;
  }
}

export default CajaService;