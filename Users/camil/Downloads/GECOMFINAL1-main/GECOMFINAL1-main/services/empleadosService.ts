import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Configuración de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export interface Empleado {
  id_empleado: number;
  nombre: string;
  apellido: string;
  DNI: string;
  correo: string;
  direccion: string;
  sucursal: string;
  rol: string;
  login_usuario: string;
}

export interface EmpleadosResponse {
  success: boolean;
  data: Empleado[];
  total: number;
}

export interface EmpleadoResponse {
  success: boolean;
  data: Empleado;
}

export const EmpleadosService = {
  // Obtener todos los empleados
  getAll: async (): Promise<Empleado[]> => {
    try {
      const response = await api.get<Empleado[]>('/empleados');
      return response.data;
    } catch (error) {
      console.error('Error al obtener empleados:', error);
      throw error;
    }
  },

  // Obtener un empleado por ID
  getById: async (id: number): Promise<Empleado> => {
    try {
      const response = await api.get<EmpleadoResponse>(`/empleados/${id}`);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error('Empleado no encontrado');
    } catch (error) {
      console.error('Error al obtener empleado:', error);
      throw error;
    }
  },

  // Obtener empleados por sucursal
  getBySucursal: async (sucursal: string): Promise<Empleado[]> => {
    try {
      const response = await api.get<EmpleadosResponse>(`/empleados/sucursal/${encodeURIComponent(sucursal)}`);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error('Error en la respuesta del servidor');
    } catch (error) {
      console.error('Error al obtener empleados por sucursal:', error);
      throw error;
    }
  },

  // Obtener empleados por rol
  getByRol: async (rol: string): Promise<Empleado[]> => {
    try {
      const empleados = await EmpleadosService.getAll();
      return empleados.filter(emp => 
        emp.rol.toLowerCase().includes(rol.toLowerCase())
      );
    } catch (error) {
      console.error('Error al filtrar empleados por rol:', error);
      throw error;
    }
  }
};

export default EmpleadosService;