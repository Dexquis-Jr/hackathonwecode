-- ============================================
-- Schéma de base de données pour EcoDabali
-- ============================================
-- Ce fichier contient toutes les tables nécessaires pour l'authentification
-- et le fonctionnement de l'application EcoDabali

-- ============================================
-- TABLES D'AUTHENTIFICATION
-- ============================================

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS auth_users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  "emailVerified" TIMESTAMP,
  image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des comptes (pour stocker les mots de passe et autres providers)
CREATE TABLE IF NOT EXISTS auth_accounts (
  id SERIAL PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  type TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  password TEXT, -- Hash du mot de passe (argon2)
  access_token TEXT,
  expires_at BIGINT,
  refresh_token TEXT,
  id_token TEXT,
  scope TEXT,
  session_state TEXT,
  token_type TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider, "providerAccountId")
);

-- Table des sessions
CREATE TABLE IF NOT EXISTS auth_sessions (
  id SERIAL PRIMARY KEY,
  "sessionToken" TEXT UNIQUE NOT NULL,
  "userId" TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  expires TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des tokens de vérification
CREATE TABLE IF NOT EXISTS auth_verification_token (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires TIMESTAMP NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- ============================================
-- TABLES DE L'APPLICATION
-- ============================================

-- Table des catégories de produits
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des profils utilisateurs (informations complémentaires)
CREATE TABLE IF NOT EXISTS user_profiles (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES auth_users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'consommateur' CHECK (role IN ('consommateur', 'commercant')),
  phone TEXT,
  location_address TEXT,
  description TEXT,
  business_name TEXT,
  business_type TEXT,
  business_hours TEXT,
  avatar_url TEXT,
  rating DECIMAL(3, 2) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
  total_reviews INTEGER DEFAULT 0,
  eco_badge BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des produits
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  seller_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  original_price DECIMAL(10, 2) NOT NULL CHECK (original_price > 0),
  reduced_price DECIMAL(10, 2) NOT NULL CHECK (reduced_price > 0 AND reduced_price <= original_price),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  expiry_date TIMESTAMP NOT NULL,
  image_url TEXT,
  location_address TEXT,
  status TEXT DEFAULT 'disponible' CHECK (status IN ('disponible', 'reserve', 'vendu', 'expire')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des réservations
CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  buyer_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT DEFAULT 'en_attente' CHECK (status IN ('en_attente', 'confirmee', 'annulee', 'terminee')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES POUR PERFORMANCE
-- ============================================

-- Index pour les recherches par email
CREATE INDEX IF NOT EXISTS idx_auth_users_email ON auth_users(email);

-- Index pour les recherches de sessions
CREATE INDEX IF NOT EXISTS idx_auth_sessions_token ON auth_sessions("sessionToken");
CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_id ON auth_sessions("userId");

-- Index pour les recherches de comptes
CREATE INDEX IF NOT EXISTS idx_auth_accounts_user_id ON auth_accounts("userId");
CREATE INDEX IF NOT EXISTS idx_auth_accounts_provider ON auth_accounts(provider, "providerAccountId");

-- Index pour les produits
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_expiry_date ON products(expiry_date);

-- Index pour les réservations
CREATE INDEX IF NOT EXISTS idx_reservations_buyer_id ON reservations(buyer_id);
CREATE INDEX IF NOT EXISTS idx_reservations_seller_id ON reservations(seller_id);
CREATE INDEX IF NOT EXISTS idx_reservations_product_id ON reservations(product_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);

-- Index unique partiel pour empêcher les réservations multiples en attente pour le même produit par le même acheteur
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_pending_reservation 
  ON reservations(product_id, buyer_id) 
  WHERE status IN ('en_attente', 'confirmee');

-- Index pour les profils utilisateurs
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- ============================================
-- DONNÉES INITIALES
-- ============================================

-- Insérer des catégories par défaut
INSERT INTO categories (name, icon) VALUES
  ('Fruits et Légumes', '🥬'),
  ('Boulangerie', '🥖'),
  ('Viande et Poisson', '🥩'),
  ('Produits Laitiers', '🥛'),
  ('Épicerie', '🛒'),
  ('Surgelés', '❄️'),
  ('Boissons', '🥤'),
  ('Pâtisserie', '🍰'),
  ('Autre', '📦')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- TRIGGERS POUR MISE À JOUR AUTOMATIQUE
-- ============================================

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Appliquer le trigger aux tables concernées
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservations_updated_at
  BEFORE UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

