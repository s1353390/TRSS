const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'traveluser',
      password: 'iJhf2lgo2CXCqF40x.',
      database: 'travel_app',
      connectTimeout: 60000
    });
    
    console.log('成功连接到 MySQL!');
    const [rows] = await connection.execute('SELECT 1 + 1 AS result');
    console.log('查询结果:', rows);
    
    await connection.end();
  } catch (error) {
    console.error('连接错误:', error);
  }
}

testConnection();
