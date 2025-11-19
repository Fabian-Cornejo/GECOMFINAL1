import { apiClient } from './api';
import { Producto } from './types';

export class ProductosService {
  static async getAllProductos(): Promise<Producto[]> {
    const response = await apiClient.get('/productos');
    return response.data;
  }

  static async getProductoById(id: number): Promise<Producto | null> {
    const response = await apiClient.get(`/productos/${id}`);
    return response.data;
  }

  static async getProductoByCodigo(codigo: string): Promise<Producto | null> {
    const response = await apiClient.get(`/productos/codigo/${codigo}`);
    return response.data;
  }

  static async searchProductos(query: string): Promise<Producto[]> {
    const response = await apiClient.get(`/productos/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  static async getProductosByCategoria(categoria: string): Promise<Producto[]> {
    const response = await apiClient.get(`/productos/categoria/${categoria}`);
    return response.data;
  }

  static async createProducto(producto: Omit<Producto, 'id'>): Promise<Producto> {
    const response = await apiClient.post('/productos', producto);
    return response.data;
  }

  static async updateProducto(id: number, producto: Partial<Producto>): Promise<Producto> {
    const response = await apiClient.put(`/productos/${id}`, producto);
    return response.data;
  }

  static async updateStock(id: number, nuevoStock: number): Promise<Producto> {
    const response = await apiClient.patch(`/productos/${id}/stock`, { stock: nuevoStock });
    return response.data;
  }

  static async deleteProducto(id: number): Promise<void> {
    await apiClient.delete(`/productos/${id}`);
  }

  static async getProductosConBajoStock(): Promise<Producto[]> {
    const response = await apiClient.get('/productos/bajo-stock');
    return response.data;
  }
}

export default ProductosService;