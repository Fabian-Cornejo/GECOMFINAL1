import axios from 'axios';
import { Insumo, PedidoCarrito } from './types';

const API_BASE_URL = 'http://localhost:3001/api';

export class InsumosService {
  static async getAllInsumos(): Promise<Insumo[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/insumos`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener insumos:', error);
      throw error;
    }
  }

  static async getInsumoById(id: number): Promise<Insumo> {
    try {
      const response = await axios.get(`${API_BASE_URL}/insumos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener insumo:', error);
      throw error;
    }
  }

  static async getInsumosBajoStock(): Promise<Insumo[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/insumos/stock-bajo`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener insumos con stock bajo:', error);
      throw error;
    }
  }

  static async createPedido(empleado_id: number, productos: PedidoCarrito[]): Promise<any> {
    try {
      const productosParaEnviar = productos.map(item => ({
        insumo_id: item.insumo.id,
        cantidad: item.cantidad
      }));

      const response = await axios.post(`${API_BASE_URL}/pedidos`, {
        empleado_id,
        productos: productosParaEnviar
      });
      return response.data;
    } catch (error) {
      console.error('Error al crear pedido:', error);
      throw error;
    }
  }

  static async getAllPedidos(): Promise<any[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/pedidos`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener pedidos:', error);
      throw error;
    }
  }

  static async getPedidosByEmpleado(empleado_id: number): Promise<any[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/pedidos/empleado/${empleado_id}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener pedidos del empleado:', error);
      throw error;
    }
  }

  static async updatePedidoEstado(id: number, estado: number): Promise<void> {
    try {
      await axios.put(`${API_BASE_URL}/pedidos/${id}`, { estado });
    } catch (error) {
      console.error('Error al actualizar estado del pedido:', error);
      throw error;
    }
  }
}