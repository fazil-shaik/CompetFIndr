"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = exports.redisClient = exports.pool = void 0;
const pg_1 = require("pg");
const redis_1 = require("redis");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});
exports.pool = pool;
const redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});
exports.redisClient = redisClient;
redisClient.on('error', (err) => console.log('❌ Redis Client Error', err));
redisClient.on('connect', () => console.log('✅ Connected to Redis'));
const initializeDatabase = async () => {
    try {
        try {
            if (!redisClient.isOpen) {
                await redisClient.connect();
            }
            console.log('✅ Redis connection established');
        }
        catch (redisError) {
            console.log('⚠️ Redis not available, continuing without caching');
        }
        await pool.query('SELECT NOW()');
        console.log('✅ Neon Database connection established');
        try {
            await pool.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        }
        catch {
            console.log('⚠️ uuid-ossp not available, using gen_random_uuid() fallback');
        }
        await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(50),
        last_name VARCHAR(50),
        company VARCHAR(100),
        industry VARCHAR(50),
        website VARCHAR(255),
        phone VARCHAR(20),
        subscription VARCHAR(20) DEFAULT 'free',
        preferences JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP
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

      CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
      CREATE INDEX IF NOT EXISTS idx_analyses_status ON analyses(status);
      CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
    `);
        console.log('✅ Database schema initialized');
    }
    catch (error) {
        console.error('❌ Database initialization error:', error);
        throw error;
    }
};
exports.initializeDatabase = initializeDatabase;
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await pool.end();
    if (redisClient.isOpen) {
        await redisClient.quit();
    }
    process.exit(0);
});
//# sourceMappingURL=database.js.map