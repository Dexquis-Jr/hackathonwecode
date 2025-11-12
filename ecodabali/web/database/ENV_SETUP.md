# Configuration des Variables d'Environnement

Créez un fichier `.env` dans le dossier `web/` avec les variables suivantes:

```bash
# URL de connexion à votre base de données PostgreSQL/Neon
DATABASE_URL=postgresql://user:password@localhost:5432/ecodabali

# Secret pour l'authentification (générez-en un avec: openssl rand -base64 32)
AUTH_SECRET=votre-secret-tres-securise-ici

# URL de base de l'application
AUTH_URL=http://localhost:4000

# CORS (optionnel)
# CORS_ORIGINS=http://localhost:3000
```

## Génération d'un Secret Sécurisé

Pour générer un secret sécurisé pour `AUTH_SECRET`, utilisez:

```bash
openssl rand -base64 32
```

Ou en ligne de commande Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

