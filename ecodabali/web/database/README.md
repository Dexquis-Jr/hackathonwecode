# Configuration de la Base de Données EcoDabali

Ce dossier contient les fichiers nécessaires pour initialiser et configurer la base de données PostgreSQL/Neon pour l'application EcoDabali.

## 📋 Prérequis

1. **Base de données PostgreSQL** (locale ou cloud)
   - Option recommandée: [Neon Database](https://neon.tech) (gratuit)
   - Alternative: PostgreSQL local ou autre service cloud (Supabase, Railway, etc.)

2. **Variable d'environnement `DATABASE_URL`**
   - Format: `postgresql://user:password@host:port/database`
   - Exemple Neon: `postgresql://user:password@ep-xxx.region.neon.tech/dbname?sslmode=require`

## 🚀 Installation Rapide

### Option 1: Utiliser Neon Database (Recommandé)

1. Créez un compte sur [neon.tech](https://neon.tech)
2. Créez un nouveau projet
3. Copiez la connection string fournie
4. Ajoutez-la dans votre fichier `.env`:
   ```bash
   DATABASE_URL=postgresql://user:password@ep-xxx.region.neon.tech/dbname?sslmode=require
   ```

### Option 2: PostgreSQL Local

1. Installez PostgreSQL sur votre machine
2. Créez une base de données:
   ```bash
   createdb ecodabali
   ```
3. Configurez `DATABASE_URL` dans votre `.env`:
   ```bash
   DATABASE_URL=postgresql://localhost:5432/ecodabali
   ```

## 📦 Initialisation de la Base de Données

### Méthode 1: Script Node.js (Recommandé)

```bash
cd web
node database/init.js
```

### Méthode 2: Exécution manuelle du schéma SQL

1. Connectez-vous à votre base de données:
   ```bash
   psql $DATABASE_URL
   ```
   
2. Exécutez le fichier de schéma:
   ```sql
   \i database/schema.sql
   ```

## 🗄️ Structure de la Base de Données

### Tables d'Authentification

- **auth_users**: Utilisateurs de l'application
- **auth_accounts**: Comptes liés (mots de passe, OAuth, etc.)
- **auth_sessions**: Sessions actives des utilisateurs
- **auth_verification_token**: Tokens de vérification email

### Tables de l'Application

- **categories**: Catégories de produits (Fruits, Boulangerie, etc.)
- **user_profiles**: Profils étendus des utilisateurs (rôle, téléphone, entreprise, etc.)
- **products**: Produits mis en vente par les commerçants
- **reservations**: Réservations de produits par les consommateurs

## 🔐 Sécurité

### Authentification

- Les mots de passe sont hashés avec **Argon2** (via le package `argon2`)
- Les sessions utilisent des tokens JWT sécurisés
- Les requêtes SQL utilisent des paramètres préparés pour éviter les injections SQL

### Validation des Entrées

- Toutes les entrées front sont validées côté serveur
- Les contraintes de base de données garantissent l'intégrité des données
- Les clés étrangères assurent la cohérence relationnelle

## 🔧 Maintenance

### Vérifier l'état de la base de données

```bash
psql $DATABASE_URL -c "\dt"  # Lister les tables
```

### Réinitialiser la base de données

⚠️ **Attention**: Cela supprimera toutes les données!

```bash
psql $DATABASE_URL -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
node database/init.js
```

### Sauvegarder la base de données

```bash
pg_dump $DATABASE_URL > backup.sql
```

### Restaurer la base de données

```bash
psql $DATABASE_URL < backup.sql
```

## 📝 Notes Importantes

1. **Ne jamais commiter** le fichier `.env` avec la `DATABASE_URL` en production
2. Utilisez des variables d'environnement différentes pour le développement et la production
3. Les migrations futures devront être gérées manuellement ou via un système de migration
4. Les index ont été créés pour optimiser les performances des requêtes fréquentes

## 🐛 Dépannage

### Erreur: "DATABASE_URL n'est pas défini"
- Vérifiez que le fichier `.env` existe dans le dossier `web/`
- Vérifiez que `DATABASE_URL` est bien défini dans ce fichier

### Erreur: "Connection refused"
- Vérifiez que votre base de données est accessible
- Vérifiez les paramètres de firewall si vous utilisez une base cloud
- Vérifiez que la connection string est correcte

### Erreur: "relation already exists"
- C'est normal si les tables existent déjà
- Le script ignore ces erreurs pour permettre les exécutions multiples

## 📚 Ressources

- [Documentation Neon Database](https://neon.tech/docs)
- [Documentation PostgreSQL](https://www.postgresql.org/docs/)
- [Documentation Argon2](https://github.com/ranisalt/node-argon2)

