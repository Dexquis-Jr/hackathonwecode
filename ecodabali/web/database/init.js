/**
 * Script d'initialisation de la base de données EcoDabali
 * 
 * Ce script crée toutes les tables nécessaires pour l'application.
 * 
 * Usage:
 *   node database/init.js
 * 
 * Prérequis:
 *   - Variable d'environnement DATABASE_URL doit être définie
 *   - PostgreSQL/Neon Database doit être accessible
 */

import { neon } from '@neondatabase/serverless';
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

async function initDatabase() {
  // Charger .env si disponible
  loadEnvFile();
  
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('❌ Erreur: DATABASE_URL n\'est pas défini dans les variables d\'environnement');
    console.error('   Veuillez définir DATABASE_URL dans votre fichier .env');
    process.exit(1);
  }

  console.log('🔄 Connexion à la base de données...');
  
  try {
    const sql = neon(databaseUrl);
    
    // Lire le fichier de schéma
    const schemaPath = join(__dirname, 'schema.sql');
    const schema = readFileSync(schemaPath, 'utf-8');
    
    console.log('📄 Lecture du schéma SQL...');
    
    // Exécuter le schéma
    // Note: Neon ne supporte pas les transactions multi-statements de la même manière
    // On va exécuter les commandes une par une
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    console.log(`📝 Exécution de ${statements.length} commandes SQL...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.length > 0) {
        try {
          await sql(statement);
          if (i % 10 === 0) {
            console.log(`   ✓ ${i + 1}/${statements.length} commandes exécutées...`);
          }
        } catch (err) {
          // Ignorer les erreurs "already exists" pour les tables et index
          if (!err.message.includes('already exists') && 
              !err.message.includes('duplicate') &&
              !err.message.includes('relation') &&
              !err.message.includes('constraint')) {
            console.warn(`   ⚠ Avertissement lors de l'exécution d'une commande:`, err.message);
          }
        }
      }
    }
    
    console.log('✅ Base de données initialisée avec succès!');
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
    console.error(error);
    process.exit(1);
  }
}

// Exécuter le script
initDatabase();

