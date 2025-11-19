const mysql = require('mysql2/promise');

(async () => {
  try {
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'frida indumentaria'
    });
    
    console.log('📋 Verificando estructura tabla arqueos_caja...');
    const [columns] = await pool.execute('DESCRIBE arqueos_caja');
    
    console.log('Columnas encontradas:');
    columns.forEach(col => {
      console.log(`- ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'})`);
    });
    
    // Verificar algunos datos existentes
    const [rows] = await pool.execute('SELECT * FROM arqueos_caja LIMIT 3');
    console.log('\nDatos existentes:');
    console.log(rows);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
})();