const { Pool } = require('../backend/node_modules/pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ,
  ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
});

async function testDatabase() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test connection
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully');
    console.log('Current time:', result.rows[0].now);
    
    // Test if tables exist
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('📊 Existing tables:', tablesResult.rows.map(row => row.table_name));
    
    // Create tables if they don't exist
    console.log('🔧 Creating tables...');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        subscription VARCHAR(20) DEFAULT 'free',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS analyses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        competitor_urls TEXT[] NOT NULL,
        status VARCHAR(20) DEFAULT 'processing',
        report_url TEXT,
        competitors JSONB,
        summary TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Tables created successfully');
    
    // Test user creation
    console.log('🧪 Testing user creation...');
    const testEmail = 'test@example.com';
    
    // Delete test user if exists
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    
    // Create test user
    const userResult = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
      [testEmail, 'hashedpassword']
    );
    
    console.log('✅ Test user created:', userResult.rows[0]);
    
    // Clean up
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    console.log('🧹 Test user cleaned up');
    
    console.log('🎉 All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await pool.end();
  }
}

testDatabase();