const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

let pool;

async function initializeDatabase() {
  let connection;
  try {
    // 1. Connect without database name first
    connection = await mysql.createConnection(dbConfig);
    
    // 2. Create database if not exists
    const dbName = process.env.DB_NAME || 'store_rating_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database "${dbName}" checked/created.`);
    
    // 3. Create pool with the database specified
    pool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 4. Create Tables
    // Create 'stores' table first
    await pool.query(`
      CREATE TABLE IF NOT EXISTS stores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        address VARCHAR(400) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('Table "stores" checked/created.');

    // Create 'users' table (which links to stores for store_owner role)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        address VARCHAR(400) NOT NULL,
        role ENUM('admin', 'user', 'store_owner') NOT NULL,
        store_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);
    console.log('Table "users" checked/created.');

    // Create 'ratings' table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        store_id INT NOT NULL,
        rating INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_store (user_id, store_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log('Table "ratings" checked/created.');

    // 5. Create default Admin if not exists
    const [adminRows] = await pool.query('SELECT * FROM users WHERE role = "admin" LIMIT 1');
    if (adminRows.length === 0) {
      const adminName = 'System Administrator User'; // 25 chars (>= 20)
      const adminEmail = 'admin@dashboard.com';
      const adminPassword = 'Admin123!'; // 9 chars (8-16, 1 uppercase, 1 special)
      const adminAddress = 'System Administrator Main HQ, Suite 100, Admin City';
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      
      await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, "admin")',
        [adminName, adminEmail, hashedPassword, adminAddress]
      );
      console.log('Default Admin user created: admin@dashboard.com / Admin123!');
    }

  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Export the query helper and initialization
module.exports = {
  initializeDatabase,
  query: (sql, params) => pool.query(sql, params),
  getPool: () => pool
};
