import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

const useSsl =
  process.env.NODE_ENV === "production" ||
  /sslmode=require/i.test(connectionString ?? "");

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
});

// Sin un listener, un error en un cliente inactivo tumba el proceso.
pool.on("error", (error) => {
  console.error("Error inesperado en el pool de PostgreSQL:", error);
});

export default pool;
