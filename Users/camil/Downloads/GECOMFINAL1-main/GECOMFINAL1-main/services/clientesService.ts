import { apiClient } from './api';
import { Cliente } from './types';

export class ClientesService {
  static async getAllClientes(): Promise<Cliente[]> {
    const response = await apiClient.get('/clientes');
    return response.data;
  }

  static async getClienteById(id: number): Promise<Cliente | null> {
    const response = await apiClient.get(`/clientes/${id}`);
    return response.data;
  }

  static async searchClientes(query: string): Promise<Cliente[]> {
    const response = await apiClient.get(`/clientes/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  static async getClienteByDni(dni: string): Promise<Cliente | null> {
    const response = await apiClient.get(`/clientes/dni/${dni}`);
    return response.data;
  }

  static async createCliente(cliente: Omit<Cliente, 'id'>): Promise<Cliente> {
    const response = await apiClient.post('/clientes', cliente);
    return response.data;
  }

  static async updateCliente(id: number, cliente: Partial<Cliente>): Promise<Cliente> {
    const response = await apiClient.put(`/clientes/${id}`, cliente);
    return response.data;
  }

  static async deleteCliente(id: number): Promise<void> {
    await apiClient.delete(`/clientes/${id}`);
  }

  static async getVentasCliente(clienteId: number): Promise<any[]> {
    const response = await apiClient.get(`/clientes/${clienteId}/ventas`);
    return response.data;
  }
}

export default ClientesService;