import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const poolConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, 
  database: process.env.DB_NAME,
  max: 20,
  connectionTimeoutMillis: 0,
  idleTimeoutMillis: 0,
};

const pool = new pg.Pool(poolConfig);

// Helper to handle schema-prefixed queries
export const query = (text, params) => {
    // Automatically prefix table names with schema if not already present
    // Simple replacement for this project scope
    const schema = process.env.DB_SCHEMA || 'booking';
    const processedText = text.replace(/(FROM|UPDATE|INSERT INTO|INTO|JOIN) ([\w_]+)/gi, (match, p1, p2) => {
        if (p2.includes('.')) return match;
        return `${p1} ${schema}.${p2}`;
    });
    return pool.query(processedText, params);
};

export const getClient = () => pool.connect();

export default pool;
