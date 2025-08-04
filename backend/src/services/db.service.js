const mysql = require('mysql2/promise');
const config = require('../config');

// Create connection pool
const pool = mysql.createPool(config.mysqlConfig);

console.log('MySQL Config:', {
  host: config.mysqlConfig.host,
  user: config.mysqlConfig.user,
  database: config.mysqlConfig.database,
  port: config.mysqlConfig.port
});

console.log('MongoDB Config:', {
  uri: config.mongoUri,
  port: config.port
});


// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('MySQL connection error:', error);
    return false;
  }
};

// Execute a query with parameters
const query = async (sql, params = []) => {
  try {
    const [rows, fields] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Get a single row by ID
const getById = async (table, idField, id) => {
  try {
    const sql = `SELECT * FROM ${table} WHERE ${idField} = ?`;
    const rows = await query(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error(`Error fetching ${table} by ID:`, error);
    throw error;
  }
};

// Get all rows from a table
const getAll = async (table, orderBy = null, limit = null) => {
  try {
    let sql = `SELECT * FROM ${table}`;
    
    if (orderBy) {
      sql += ` ORDER BY ${orderBy}`;
    }
    
    if (limit) {
      sql += ` LIMIT ${parseInt(limit)}`;
    }
    
    return await query(sql);
  } catch (error) {
    console.error(`Error fetching all ${table}:`, error);
    throw error;
  }
};

// Insert a new row
const insert = async (table, data) => {
  try {
    const columns = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);
    
    const sql = `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`;
    const result = await query(sql, values);
    
    return result;
  } catch (error) {
    console.error(`Error inserting into ${table}:`, error);
    throw error;
  }
};

// Update a row
const update = async (table, idField, id, data) => {
  try {
    const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];
    
    const sql = `UPDATE ${table} SET ${setClause} WHERE ${idField} = ?`;
    const result = await query(sql, values);
    
    return result;
  } catch (error) {
    console.error(`Error updating ${table}:`, error);
    throw error;
  }
};

// Delete a row
const remove = async (table, idField, id) => {
  try {
    const sql = `DELETE FROM ${table} WHERE ${idField} = ?`;
    const result = await query(sql, [id]);
    
    return result;
  } catch (error) {
    console.error(`Error deleting from ${table}:`, error);
    throw error;
  }
};

module.exports = {
  pool,
  testConnection,
  query,
  getById,
  getAll,
  insert,
  update,
  remove
};
