// Converted to MySQL connection helper
// This file now exports a function that returns the MySQL connection pool from src/lib/db.ts

import db from '@/lib/db';

/**
 * Returns the MySQL connection pool.
 * @returns {import('mysql2/promise').Pool}
 */
export const connectMySQL = async () => {
  return db;
};
