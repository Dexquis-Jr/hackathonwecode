/**
 * Configuration d'authentification pour MySQL
 * 
 * Ce fichier adapte le système d'authentification pour utiliser MySQL au lieu de PostgreSQL
 */
import CreateAuth from "@auth/create"
import Credentials from "@auth/core/providers/credentials"
import mysql from 'mysql2/promise'
import { hash, verify } from 'argon2'

// Parser l'URL de connexion MySQL
function parseMySQLUrl(url) {
  if (!url) return null;
  
  try {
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

// Créer un pool de connexions MySQL
const databaseUrl = process.env.DATABASE_URL;
const config = parseMySQLUrl(databaseUrl);

if (!config) {
  throw new Error('DATABASE_URL must be a valid MySQL connection string (mysql://user:password@host:port/database)');
}

const pool = mysql.createPool({
  host: config.host,
  port: config.port,
  user: config.user,
  password: config.password,
  database: config.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Wrapper pour convertir les résultats MySQL en format compatible
function createMySQLClient() {
  return {
    async query(sql, params = []) {
      // Convertir la syntaxe PostgreSQL ($1, $2) en MySQL (?)
      let mysqlSql = sql;
      const mysqlParams = [];
      
      // Remplacer $1, $2, etc. par ?
      mysqlSql = mysqlSql.replace(/\$(\d+)/g, (match, index) => {
        const paramIndex = parseInt(index) - 1;
        if (params[paramIndex] !== undefined) {
          mysqlParams.push(params[paramIndex]);
        }
        return '?';
      });
      
      // Gérer RETURNING (MySQL utilise SELECT LAST_INSERT_ID() ou récupère après INSERT)
      const hasReturning = /RETURNING\s+[\w\s,]+/i.test(mysqlSql);
      if (hasReturning) {
        // Extraire les colonnes après RETURNING
        const returningMatch = mysqlSql.match(/RETURNING\s+([\w\s,]+)/i);
        const returningCols = returningMatch ? returningMatch[1] : '*';
        
        // Si c'est un INSERT, on fait l'INSERT puis un SELECT
        if (/^INSERT\s+INTO/i.test(mysqlSql)) {
          mysqlSql = mysqlSql.replace(/\s+RETURNING\s+[\w\s,]+/i, '');
          const [result] = await pool.execute(mysqlSql, mysqlParams);
          
          // Pour INSERT, récupérer l'ID inséré
          if (result.insertId) {
            const selectSql = `SELECT ${returningCols} FROM ${mysqlSql.match(/INSERT\s+INTO\s+(\w+)/i)?.[1]} WHERE id = ?`;
            const [rows] = await pool.execute(selectSql, [result.insertId]);
            return { rows: rows, rowCount: rows.length, rowsAffected: result.affectedRows };
          }
          
          // Si pas d'ID auto-incrémenté, faire un SELECT avec les valeurs insérées
          const [rows] = await pool.execute(
            `SELECT ${returningCols} FROM ${mysqlSql.match(/INSERT\s+INTO\s+(\w+)/i)?.[1]} WHERE ${returningCols.split(',').map((_, i) => `${returningCols.split(',')[i].trim()} = ?`).join(' AND ')}`,
            mysqlParams.slice(-mysqlParams.length)
          );
          return { rows: rows, rowCount: rows.length, rowsAffected: result.affectedRows };
        }
        
        // Pour UPDATE, faire l'UPDATE puis un SELECT
        if (/^UPDATE/i.test(mysqlSql)) {
          mysqlSql = mysqlSql.replace(/\s+RETURNING\s+[\w\s,]+/i, '');
          const tableMatch = mysqlSql.match(/UPDATE\s+(\w+)/i);
          const whereMatch = mysqlSql.match(/WHERE\s+(.+)/i);
          
          await pool.execute(mysqlSql, mysqlParams);
          
          if (whereMatch && tableMatch) {
            const [rows] = await pool.execute(
              `SELECT ${returningCols} FROM ${tableMatch[1]} WHERE ${whereMatch[1]}`,
              mysqlParams.slice(-whereMatch[1].split('?').length - 1)
            );
            return { rows: rows, rowCount: rows.length };
          }
        }
        
        // Pour DELETE avec RETURNING, MySQL ne le supporte pas directement
        mysqlSql = mysqlSql.replace(/\s+RETURNING\s+[\w\s,]+/i, '');
      }
      
      const [rows, fields] = await pool.execute(mysqlSql, mysqlParams.length > 0 ? mysqlParams : params);
      return { 
        rows: Array.isArray(rows) ? rows : [rows], 
        rowCount: Array.isArray(rows) ? rows.length : (rows ? 1 : 0),
        rowsAffected: fields ? fields.affectedRows : rows.length
      };
    }
  };
}

const client = createMySQLClient();

function Adapter(client) {
  return {
    async createVerificationToken(verificationToken) {
      const { identifier, expires, token } = verificationToken;
      const sql = `
        INSERT INTO auth_verification_token (identifier, expires, token)
        VALUES (?, ?, ?)
      `;
      await client.query(sql, [identifier, expires, token]);
      return verificationToken;
    },
    async useVerificationToken({ identifier, token }) {
      const sql = `DELETE FROM auth_verification_token
        WHERE identifier = ? AND token = ?
      `;
      const result = await client.query(sql, [identifier, token]);
      return result.rowCount !== 0 ? result.rows[0] : null;
    },
    async createUser(user) {
      const { id, name, email, emailVerified, image } = user;
      const sql = `
        INSERT INTO auth_users (id, name, email, emailVerified, image)
        VALUES (?, ?, ?, ?, ?)
      `;
      await client.query(sql, [id, name, email, emailVerified, image]);
      // Récupérer l'utilisateur créé
      const [rows] = await pool.execute(
        'SELECT id, name, email, emailVerified, image FROM auth_users WHERE id = ?',
        [id]
      );
      return rows[0];
    },
    async getUser(id) {
      const sql = 'SELECT * FROM auth_users WHERE id = ?';
      try {
        const result = await client.query(sql, [id]);
        return result.rowCount === 0 ? null : result.rows[0];
      } catch {
        return null;
      }
    },
    async getUserByEmail(email) {
      const sql = 'SELECT * FROM auth_users WHERE email = ?';
      const result = await client.query(sql, [email]);
      if (result.rowCount === 0) {
        return null;
      }
      const userData = result.rows[0];
      const accountsData = await client.query(
        'SELECT * FROM auth_accounts WHERE providerAccountId = ?',
        [userData.id]
      );
      return {
        ...userData,
        accounts: accountsData.rows || [],
      };
    },
    async getUserByAccount({ providerAccountId, provider }) {
      const sql = `
        SELECT u.* FROM auth_users u 
        JOIN auth_accounts a ON u.id = a.userId
        WHERE a.provider = ? AND a.providerAccountId = ?
      `;
      const result = await client.query(sql, [provider, providerAccountId]);
      return result.rowCount !== 0 ? result.rows[0] : null;
    },
    async updateUser(user) {
      const fetchSql = 'SELECT * FROM auth_users WHERE id = ?';
      const query1 = await client.query(fetchSql, [user.id]);
      const oldUser = query1.rows[0];

      const newUser = { ...oldUser, ...user };
      const { id, name, email, emailVerified, image } = newUser;
      
      const updateSql = `
        UPDATE auth_users SET
        name = ?, email = ?, emailVerified = ?, image = ?
        WHERE id = ?
      `;
      await client.query(updateSql, [name, email, emailVerified, image, id]);
      
      const [rows] = await pool.execute(
        'SELECT name, id, email, emailVerified, image FROM auth_users WHERE id = ?',
        [id]
      );
      return rows[0];
    },
    async linkAccount(account) {
      const sql = `
        INSERT INTO auth_accounts (
          userId, provider, type, providerAccountId,
          access_token, expires_at, refresh_token, id_token,
          scope, session_state, token_type, password
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        account.userId,
        account.provider,
        account.type,
        account.providerAccountId,
        account.access_token,
        account.expires_at,
        account.refresh_token,
        account.id_token,
        account.scope,
        account.session_state,
        account.token_type,
        account.extraData?.password,
      ];
      await client.query(sql, params);
      
      // Récupérer le compte créé (utiliser LAST_INSERT_ID())
      const [rows] = await pool.execute(
        'SELECT * FROM auth_accounts WHERE userId = ? AND provider = ? AND providerAccountId = ?',
        [account.userId, account.provider, account.providerAccountId]
      );
      return rows[0];
    },
    async createSession({ sessionToken, userId, expires }) {
      if (userId === undefined) {
        throw Error('userId is undef in createSession');
      }
      const sql = `
        INSERT INTO auth_sessions (userId, expires, sessionToken)
        VALUES (?, ?, ?)
      `;
      await client.query(sql, [userId, expires, sessionToken]);
      
      // Récupérer la session créée
      const [rows] = await pool.execute(
        'SELECT id, sessionToken, userId, expires FROM auth_sessions WHERE sessionToken = ?',
        [sessionToken]
      );
      return rows[0];
    },
    async getSessionAndUser(sessionToken) {
      if (sessionToken === undefined) {
        return null;
      }
      const result1 = await client.query(
        'SELECT * FROM auth_sessions WHERE sessionToken = ?',
        [sessionToken]
      );
      if (result1.rowCount === 0) {
        return null;
      }
      const session = result1.rows[0];

      const result2 = await client.query(
        'SELECT * FROM auth_users WHERE id = ?',
        [session.userId]
      );
      if (result2.rowCount === 0) {
        return null;
      }
      const user = result2.rows[0];
      return { session, user };
    },
    async updateSession(session) {
      const { sessionToken } = session;
      const result1 = await client.query(
        'SELECT * FROM auth_sessions WHERE sessionToken = ?',
        [sessionToken]
      );
      if (result1.rowCount === 0) {
        return null;
      }
      const originalSession = result1.rows[0];
      const newSession = { ...originalSession, ...session };
      
      const sql = `
        UPDATE auth_sessions SET expires = ?
        WHERE sessionToken = ?
      `;
      await client.query(sql, [newSession.expires, newSession.sessionToken]);
      
      const [rows] = await pool.execute(
        'SELECT * FROM auth_sessions WHERE sessionToken = ?',
        [sessionToken]
      );
      return rows[0];
    },
    async deleteSession(sessionToken) {
      const sql = 'DELETE FROM auth_sessions WHERE sessionToken = ?';
      await client.query(sql, [sessionToken]);
    },
    async unlinkAccount(partialAccount) {
      const { provider, providerAccountId } = partialAccount;
      const sql = 'DELETE FROM auth_accounts WHERE providerAccountId = ? AND provider = ?';
      await client.query(sql, [providerAccountId, provider]);
    },
    async deleteUser(userId) {
      await client.query('DELETE FROM auth_users WHERE id = ?', [userId]);
      await client.query('DELETE FROM auth_sessions WHERE userId = ?', [userId]);
      await client.query('DELETE FROM auth_accounts WHERE userId = ?', [userId]);
    },
  };
}

const adapter = Adapter(client);

export const { auth } = CreateAuth({
  providers: [
    Credentials({
      id: 'credentials-signin',
      name: 'Credentials Sign in',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const { email, password } = credentials;
        if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
          return null;
        }

        const user = await adapter.getUserByEmail(email);
        if (!user) return null;
        
        const matchingAccount = user.accounts.find(
          (account) => account.provider === 'credentials'
        );
        const accountPassword = matchingAccount?.password;
        if (!accountPassword) return null;

        const isValid = await verify(accountPassword, password);
        if (!isValid) return null;

        return user;
      },
    }),
    Credentials({
      id: 'credentials-signup',
      name: 'Credentials Sign up',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        name: { label: 'Name', type: 'text', required: false },
        image: { label: 'Image', type: 'text', required: false },
      },
      authorize: async (credentials) => {
        const { email, password } = credentials;
        if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
          return null;
        }

        const user = await adapter.getUserByEmail(email);
        if (!user) {
          const newUser = await adapter.createUser({
            id: crypto.randomUUID(),
            emailVerified: null,
            email,
            name: typeof credentials.name === 'string' && credentials.name.trim().length > 0
              ? credentials.name
              : undefined,
            image: typeof credentials.image === 'string' ? credentials.image : undefined,
          });
          await adapter.linkAccount({
            extraData: { password: await hash(password) },
            type: 'credentials',
            userId: newUser.id,
            providerAccountId: newUser.id,
            provider: 'credentials',
          });
          return newUser;
        }
        return null;
      },
    })
  ],
  pages: {
    signIn: '/account/signin',
    signOut: '/account/logout',
  },
});

