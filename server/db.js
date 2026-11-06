import mysql from 'mysql2/promise';

export function database(url = process.env.DATABASE_URL) {
  if (!url) throw new Error('Configure DATABASE_URL.');
  return mysql.createPool({uri: url, dateStrings: true, charset: 'utf8mb4', connectionLimit: 10, timezone: '+00:00'});
}

export async function transaction(db, operation) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
