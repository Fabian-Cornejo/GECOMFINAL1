import * as mysql from 'mysql2/promise';

// Configuración de conexión a MySQL
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'frida_indumentaria',
  acquireTimeout: 60000,
  timeout: 60000,
};

// Crear conexión
let connection: mysql.Connection | null = null;

export class DatabaseService {
  static async getConnection() {
    try {
      if (!connection) {
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conexión directa a MySQL establecida');
      }
      return connection;
    } catch (error) {
      console.error('❌ Error conectando a MySQL:', error);
      throw error;
    }
  }

  static async query(sql: string, params?: any[]) {
    try {
      const conn = await this.getConnection();
      const [rows] = await conn.execute(sql, params || []);
      return rows;
    } catch (error) {
      console.error('Error ejecutando query:', error);
      throw error;
    }
  }

  static async close() {
    if (connection) {
      await connection.end();
      connection = null;
    }
  }
}

export default DatabaseService;