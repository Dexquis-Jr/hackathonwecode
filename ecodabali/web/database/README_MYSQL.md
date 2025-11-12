# Configuration de la Base de Données MySQL pour EcoDabali

Ce guide explique comment configurer et utiliser MySQL local avec l'application EcoDabali.

## 📋 Prérequis

1. **MySQL installé localement**
   - MySQL 8.0+ (recommandé) ou MySQL 5.7+
   - Alternative: MariaDB 10.3+

2. **Base de données créée**
   ```sql
   CREATE DATABASE ecodabali CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

## 🚀 Installation

### 1. Installer les dépendances

```bash
cd web
npm install
```

Cela installera `mysql2` qui est nécessaire pour la connexion MySQL.

### 2. Configurer les variables d'environnement

Créez un fichier `.env` dans le dossier `web/` avec:

```bash
# URL de connexion MySQL
# Format: mysql://user:password@host:port/database
DATABASE_URL=mysql://root:password@localhost:3306/ecodabali

# Secret pour l'authentification
AUTH_SECRET=votre-secret-tres-securise-ici

# URL de base de l'application
AUTH_URL=http://localhost:4000
```

**Note importante**: Remplacez `root` et `password` par vos identifiants MySQL.

### 3. Initialiser la base de données

```bash
npm run db:init:mysql
```

Ou directement:

```bash
node database/init.mysql.js
```

## 🔄 Migration depuis PostgreSQL/Neon

Si vous aviez déjà configuré PostgreSQL, vous devez:

1. **Remplacer les fichiers de configuration**:
   - Remplacez `src/auth.js` par `src/auth.mysql.js`
   - Remplacez `src/app/api/utils/sql.js` par `src/app/api/utils/sql.mysql.js`

2. **Mettre à jour les imports** dans les fichiers qui utilisent ces modules

3. **Réinitialiser la base de données** avec le schéma MySQL

## 📝 Structure des Tables

Le schéma MySQL crée les mêmes tables que PostgreSQL, mais avec des adaptations:

- **Types de données**: `TEXT` → `VARCHAR(255)` ou `TEXT` selon le cas
- **Auto-incrémentation**: `SERIAL` → `AUTO_INCREMENT`
- **Guillemets**: Pas de guillemets doubles pour les identifiants, utilisation de backticks si nécessaire
- **Contraintes CHECK**: Supportées depuis MySQL 8.0.16
- **ENUM**: Utilisé pour les statuts au lieu de CHECK avec liste de valeurs

## 🔧 Utilisation

### Connexion à MySQL

```bash
mysql -u root -p ecodabali
```

### Vérifier les tables

```sql
SHOW TABLES;
```

### Voir la structure d'une table

```sql
DESCRIBE auth_users;
```

## 🐛 Dépannage

### Erreur: "ECONNREFUSED"

**Cause**: MySQL n'est pas démarré ou les identifiants sont incorrects.

**Solution**:
```bash
# Démarrer MySQL (Linux)
sudo systemctl start mysql

# Ou (macOS avec Homebrew)
brew services start mysql

# Vérifier que MySQL écoute sur le port 3306
netstat -an | grep 3306
```

### Erreur: "Access denied"

**Cause**: Identifiants incorrects dans `DATABASE_URL`.

**Solution**: Vérifiez vos identifiants MySQL:
```bash
mysql -u root -p
```

### Erreur: "Unknown database 'ecodabali'"

**Cause**: La base de données n'existe pas.

**Solution**: Créez la base de données:
```sql
CREATE DATABASE ecodabali CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Erreur: "Table already exists"

**Cause**: Les tables existent déjà.

**Solution**: C'est normal, le script ignore ces erreurs. Si vous voulez réinitialiser:
```sql
DROP DATABASE ecodabali;
CREATE DATABASE ecodabali CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Puis réexécutez `npm run db:init:mysql`.

## 📊 Différences avec PostgreSQL

| Fonctionnalité | PostgreSQL | MySQL |
|---------------|------------|-------|
| Types auto-incrémentés | `SERIAL` | `AUTO_INCREMENT` |
| Paramètres de requête | `$1, $2` | `?` |
| RETURNING | Supporté nativement | Via `LAST_INSERT_ID()` |
| Index uniques partiels | `WHERE` dans l'index | Géré dans l'application |
| Contraintes CHECK | Supportées | MySQL 8.0.16+ |
| ENUM | Non recommandé | Supporté et utilisé |

## 🔐 Sécurité

- Les mots de passe sont toujours hashés avec **Argon2**
- Les requêtes utilisent des **paramètres préparés** pour éviter les injections SQL
- Les connexions utilisent un **pool de connexions** pour la performance

## 📚 Ressources

- [Documentation MySQL](https://dev.mysql.com/doc/)
- [Documentation mysql2 (Node.js)](https://github.com/sidorares/node-mysql2)
- [Documentation MariaDB](https://mariadb.com/kb/en/documentation/)

