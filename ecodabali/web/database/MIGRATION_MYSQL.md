# Guide de Migration vers MySQL

Pour utiliser MySQL au lieu de PostgreSQL/Neon, suivez ces étapes:

## 1. Installer MySQL

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install mysql-server

# macOS (Homebrew)
brew install mysql
brew services start mysql

# Créer la base de données
mysql -u root -p
CREATE DATABASE ecodabali CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

## 2. Installer les dépendances

```bash
cd web
npm install mysql2
```

## 3. Configurer les variables d'environnement

Dans `web/.env`, changez `DATABASE_URL`:

```bash
# Avant (PostgreSQL/Neon)
# DATABASE_URL=postgresql://user:password@host:port/database

# Après (MySQL)
DATABASE_URL=mysql://root:password@localhost:3306/ecodabali
```

## 4. Remplacer les fichiers

### Option A: Remplacer directement (recommandé pour MySQL uniquement)

```bash
cd web/src
mv auth.js auth.postgres.js
mv auth.mysql.js auth.js

cd app/api/utils
mv sql.js sql.postgres.js
mv sql.mysql.js sql.js
```

### Option B: Modifier les imports (si vous voulez garder les deux)

Modifiez les fichiers qui importent `auth.js` et `sql.js` pour pointer vers les versions MySQL.

## 5. Initialiser la base de données

```bash
npm run db:init:mysql
```

## 6. Vérifier que tout fonctionne

Démarrez l'application:

```bash
npm run dev
```

Testez la connexion et l'inscription sur `/account/signin` et `/account/signup`.

## Notes importantes

- Les données existantes dans PostgreSQL ne seront **pas** migrées automatiquement
- Vous devrez recréer les utilisateurs et les données
- Les schémas sont compatibles, mais les syntaxes SQL diffèrent

## Retour à PostgreSQL

Si vous voulez revenir à PostgreSQL:

```bash
# Restaurer les fichiers
mv auth.postgres.js auth.js
mv sql.postgres.js sql.js

# Changer DATABASE_URL dans .env
# DATABASE_URL=postgresql://...

# Réinitialiser
npm run db:init
```

