/**
 * Script d'initialisation de la base de données EcoDabali pour MySQL
 * 
 * Ce script crée toutes les tables nécessaires pour l'application.
 * 
 * Usage:
 *   node database/init.mysql.js
 * 
 * Prérequis:
 *   - Variable d'environnement DATABASE_URL doit être définie (format MySQL)
 *   - MySQL doit être installé et accessible
 *   - La base de données doit être créée (CREATE DATABASE ecodabali;)
 */

import mysql from 'mysql2/promise';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Charger les variables d'environnement depuis .env si disponible
function loadEnvFile() {
  const envPath = join(__dirname, '..', '.env');
  if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').trim();
        if (key && value && !process.env[key]) {
          process.env[key] = value.replace(/^["']|["']$/g, '');
        }
      }
    });
  }
}

// Parser l'URL de connexion MySQL
function parseMySQLUrl(url) {
  try {
    // Format: mysql://user:password@host:port/database
    const match = url.match(/^mysql:\/\/([^:]+):([^@]+)@([^:]+):?(\d+)?\/(.+)$/);
    if (match) {
      return {
        user: match[1],
        password: match[2],
        host: match[3],
        port: match[4] ? parseInt(match[4]) : 3306,
        database: match[5].split('?')[0], // Enlever les paramètres de requête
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
    throw new Error('Format d\'URL MySQL invalide');
  } catch (error) {
    throw new Error(`Impossible de parser DATABASE_URL: ${error.message}`);
  }
}

async function initDatabase() {
  // Charger .env si disponible
  loadEnvFile();
  
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('❌ Erreur: DATABASE_URL n\'est pas défini dans les variables d\'environnement');
    console.error('   Veuillez définir DATABASE_URL dans votre fichier .env');
    console.error('   Format: mysql://user:password@host:port/database');
    process.exit(1);
  }

  console.log('🔄 Connexion à la base de données MySQL...');
  
  try {
    // Parser l'URL de connexion
    const config = parseMySQLUrl(databaseUrl);
    
    // Créer la connexion
    const connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      multipleStatements: true, // Permettre les requêtes multiples
    });
    
    console.log(`✅ Connecté à MySQL (${config.host}:${config.port}/${config.database})`);
    
    // Lire le fichier de schéma
    const schemaPath = join(__dirname, 'schema.mysql.sql');
    const schema = readFileSync(schemaPath, 'utf-8');
    
    console.log('📄 Lecture du schéma SQL...');
    
    // Exécuter le schéma
    // MySQL supporte les requêtes multiples avec multipleStatements: true
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('/*'));
    
    console.log(`📝 Exécution de ${statements.length} commandes SQL...`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.length > 0) {
        try {
          await connection.query(statement);
          successCount++;
          if ((i + 1) % 10 === 0) {
            console.log(`   ✓ ${i + 1}/${statements.length} commandes exécutées...`);
          }
        } catch (err) {
          // Ignorer les erreurs "already exists" pour les tables et index
          if (err.code === 'ER_TABLE_EXISTS_ERROR' || 
              err.code === 'ER_DUP_KEYNAME' ||
              err.message.includes('already exists') ||
              err.message.includes('Duplicate')) {
            // Ignorer silencieusement
          } else {
            console.warn(`   ⚠ Avertissement (ligne ${i + 1}):`, err.message);
            errorCount++;
          }
        }
      }
    }
    
    await connection.end();
    
    console.log('');
    console.log('✅ Base de données initialisée avec succès!');
    console.log(`   ${successCount} commandes exécutées, ${errorCount} avertissements`);
    console.log('');
    console.log('📊 Tables créées:');
    console.log('   - auth_users');
    console.log('   - auth_accounts');
    console.log('   - auth_sessions');
    console.log('   - auth_verification_token');
    console.log('   - categories');
    console.log('   - user_profiles');
    console.log('   - products');
    console.log('   - reservations');
    console.log('');
    console.log('🎉 Vous pouvez maintenant utiliser l\'application!');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base de données:');
    console.error(error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('');
      console.error('💡 Vérifiez que:');
      console.error('   - MySQL est démarré');
      console.error('   - Les identifiants dans DATABASE_URL sont corrects');
      console.error('   - La base de données existe (CREATE DATABASE ecodabali;)');
    }
    process.exit(1);
  }
}

// Exécuter le script
initDatabase();

