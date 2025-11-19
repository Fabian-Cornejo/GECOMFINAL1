const mysql = require('mysql2/promise');

(async () => {
  try {
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'frida indumentaria'
    });
    
    console.log('📋 Verificando estructura tabla movimientos_caja...');
    const [columns] = await pool.execute('DESCRIBE movimientos_caja');
    
    console.log('Columnas encontradas:');
    columns.forEach(col => {
      console.log(`- ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'})`);
    });
    
    // Verificar algunos datos existentes
    const [rows] = await pool.execute('SELECT * FROM movimientos_caja LIMIT 3');
    console.log('\nDatos existentes:');
    console.log(rows);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
})();