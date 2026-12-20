// src/config/database.js
const mysql = require('mysql2/promise');

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: process.env.MYSQL_PORT || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'sync_schedule',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// Test and initialize database
const initializeDatabase = async () => {
  try {
    console.log('🔌 Testing database connection (attempt 1/3)...');
    
    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ Got database connection from pool');
    
    // Test ping
    await connection.ping();
    console.log('✅ Database ping successful');
    
    // Test simple query
    const [rows] = await connection.query('SELECT 1 as test');
    console.log('✅ Database query test successful:', rows);
    
    // Release connection back to pool
    connection.release();
    
    // Create tables
    await createTables();
    
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

// Create necessary tables
const createTables = async () => {
  try {
    const connection = await pool.getConnection();
    
    // Faculty table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS faculty (
        id INT AUTO_INCREMENT PRIMARY KEY,
        faculty_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        department VARCHAR(100) NOT NULL,
        subjects TEXT,
        max_hours_per_week INT DEFAULT 20,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Classrooms table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS classrooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        capacity INT NOT NULL,
        type ENUM('Classroom', 'Lecture Hall', 'Lab') NOT NULL,
        equipment TEXT,
        is_available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Labs table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS labs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        capacity INT NOT NULL,
        equipment TEXT,
        subjects TEXT,
        is_available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Subjects table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(20) NOT NULL,
        branch VARCHAR(100) NOT NULL,
        semester INT NOT NULL,
        lectures_per_week INT NOT NULL,
        is_lab BOOLEAN DEFAULT FALSE,
        duration INT DEFAULT 1,
        faculty_ids TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Timetables table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS timetables (
        id INT AUTO_INCREMENT PRIMARY KEY,
        branch VARCHAR(100) NOT NULL,
        semester INT NOT NULL,
        division VARCHAR(10) NOT NULL,
        valid_from DATE NOT NULL,
        valid_to DATE NOT NULL,
        total_lectures_per_day INT NOT NULL,
        total_lectures_per_week INT NOT NULL,
        generated_by VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Schedules table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        timetable_id INT NOT NULL,
        day VARCHAR(20) NOT NULL,
        time_slot VARCHAR(20) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        faculty_id INT,
        classroom_id INT,
        lab_id INT,
        is_lab BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (timetable_id) REFERENCES timetables(id) ON DELETE CASCADE
      )
    `);

    connection.release();
    console.log('📋 Database tables created/verified successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

// Get connection from pool
const getConnection = async () => {
  return await pool.getConnection();
};

// Get database (returns pool for queries)
const getDatabase = () => {
  return pool;
};

// Helper functions for JSON fields
const parseJSON = (jsonString) => {
  if (!jsonString) return [];
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    return [];
  }
};

const stringifyJSON = (data) => {
  return JSON.stringify(data || []);
};

// Close all connections
const closeDatabase = async () => {
  try {
    await pool.end();
    console.log('🗄️  Database connections closed');
  } catch (error) {
    console.error('Error closing database:', error);
  }
};

module.exports = {
  initDatabase: initializeDatabase,
  getConnection,
  getDatabase,
  closeDatabase,
  parseJSON,
  stringifyJSON
};