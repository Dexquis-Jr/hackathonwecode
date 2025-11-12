import mysql from 'mysql2/promise';

// Parser l'URL de connexion MySQL
function parseMySQLUrl(url) {
  if (!url) return null;
  
  try {
    // Format: mysql://user:password@host:port/database
    const match = url.match(/^mysql:\/\/([^:]+):([^@]+)@([^:]+):?(\d+)?\/(.+)$/);
    if (match) {
      return {
        user: match[1],
        password: match[2],
        host: match[3],
        port: match[4] ? parseInt(match[4]) : 3306,
        database: match[5].split('?')[0],
      };
    }
    // Format alternatif: mysql://user:password@host/database
    const match2 = url.match(/^mysql:\/\/([^:]+):([^@]+)@([^/]+)\/(.+)$/);
    if (match2) {
      return {
        user: match2[1],
        password: match2[2],
        host: match2[3],
        port: 3306,
        database: match2[4].split('?')[0],
      };
    }
    return null;
  } catch {
    return null;
  }
}

// Créer un pool de connexions
let pool = null;

function getPool() {
  if (pool) return pool;
  
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'No database connection string was provided. Perhaps process.env.DATABASE_URL has not been set'
    );
  }
  
  const config = parseMySQLUrl(databaseUrl);
  if (!config) {
    throw new Error('Invalid MySQL connection string format. Expected: mysql://user:password@host:port/database');
  }
  
  pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });
  
  return pool;
}

// Fonction SQL compatible avec l'API Neon (tagged template literals)
const sql = async (strings, ...values) => {
  const pool = getPool();
  
  // Si appelé avec des template literals (sql`SELECT * FROM table WHERE id = ${id}`)
  if (strings && Array.isArray(strings)) {
    let query = '';
    const params = [];
    
    for (let i = 0; i < strings.length; i++) {
      query += strings[i];
      if (i < values.length) {
        query += '?';
        params.push(values[i]);
      }
    }
    
    const [rows] = await pool.execute(query, params);
    return rows;
  }
  
  // Si appelé avec une requête et des paramètres (sql(query, params))
  if (typeof strings === 'string') {
    const [rows] = await pool.execute(strings, values[0] || []);
    return rows;
  }
  
  throw new Error('Invalid SQL query format');
};

// Support pour les transactions
sql.transaction = async (callback) => {
  const pool = getPool();
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export default sql;

