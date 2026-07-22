import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// A single shared connection pool. Pooling matters here because the
// dashboard fires several analytics queries per page load and we don't
// want to pay for a fresh TCP + auth handshake on every one of them.
export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "luxeread_dev",
  database: process.env.DB_NAME ?? "luxeread",
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

export async function pingDatabase(): Promise<boolean> {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return true;
  } catch (err) {
    console.error("Database ping failed:", err);
    return false;
  }
}
