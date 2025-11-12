-- ============================================
-- Schéma de base de données pour EcoDabali (MySQL)
-- ============================================
-- Ce fichier contient toutes les tables nécessaires pour l'authentification
-- et le fonctionnement de l'application EcoDabali avec MySQL

-- ============================================
-- TABLES D'AUTHENTIFICATION
-- ============================================

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS auth_users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  emailVerified DATETIME NULL,
  image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des comptes (pour stocker les mots de passe et autres providers)
CREATE TABLE IF NOT EXISTS auth_accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  providerAccountId VARCHAR(255) NOT NULL,
  password TEXT, -- Hash du mot de passe (argon2)
  access_token TEXT,
  expires_at BIGINT,
  refresh_token TEXT,
  id_token TEXT,
  scope TEXT,
  session_state TEXT,
  token_type VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_provider_account (provider, providerAccountId),
  KEY idx_user_id (userId),
  CONSTRAINT fk_accounts_user FOREIGN KEY (userId) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des sessions
CREATE TABLE IF NOT EXISTS auth_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sessionToken VARCHAR(255) UNIQUE NOT NULL,
  userId VARCHAR(255) NOT NULL,
  expires DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_session_token (sessionToken),
  KEY idx_user_id (userId),
  CONSTRAINT fk_sessions_user FOREIGN KEY (userId) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des tokens de vérification
CREATE TABLE IF NOT EXISTS auth_verification_token (
  identifier VARCHAR(255) NOT NULL,
  token VARCHAR(255) NOT NULL,
  expires DATETIME NOT NULL,
  PRIMARY KEY (identifier, token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLES DE L'APPLICATION
-- ============================================

-- Table des catégories de produits
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  icon VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des profils utilisateurs (informations complémentaires)
CREATE TABLE IF NOT EXISTS user_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL UNIQUE,
  role ENUM('consommateur', 'commercant') DEFAULT 'consommateur',
  phone VARCHAR(20),
  location_address TEXT,
  description TEXT,
  business_name VARCHAR(255),
  business_type VARCHAR(255),
  business_hours TEXT,
  avatar_url TEXT,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  total_reviews INT DEFAULT 0,
  eco_badge BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_user_id (user_id),
  KEY idx_role (role),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE,
  CONSTRAINT chk_rating CHECK (rating >= 0 AND rating <= 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des produits
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INT,
  seller_id VARCHAR(255) NOT NULL,
  original_price DECIMAL(10, 2) NOT NULL,
  reduced_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  expiry_date DATETIME NOT NULL,
  image_url TEXT,
  location_address TEXT,
  status ENUM('disponible', 'reserve', 'vendu', 'expire') DEFAULT 'disponible',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_seller_id (seller_id),
  KEY idx_category_id (category_id),
  KEY idx_status (status),
  KEY idx_expiry_date (expiry_date),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_seller FOREIGN KEY (seller_id) REFERENCES auth_users(id) ON DELETE CASCADE,
  CONSTRAINT chk_original_price CHECK (original_price > 0),
  CONSTRAINT chk_reduced_price CHECK (reduced_price > 0 AND reduced_price <= original_price),
  CONSTRAINT chk_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des réservations
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  buyer_id VARCHAR(255) NOT NULL,
  seller_id VARCHAR(255) NOT NULL,
  message TEXT,
  status ENUM('en_attente', 'confirmee', 'annulee', 'terminee') DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_buyer_id (buyer_id),
  KEY idx_seller_id (seller_id),
  KEY idx_product_id (product_id),
  KEY idx_status (status),
  CONSTRAINT fk_reservations_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_reservations_buyer FOREIGN KEY (buyer_id) REFERENCES auth_users(id) ON DELETE CASCADE,
  CONSTRAINT fk_reservations_seller FOREIGN KEY (seller_id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Index pour les réservations (la contrainte unique partielle sera gérée dans l'application)
-- MySQL 8.0+ supporte les index fonctionnels, mais pour la compatibilité avec les versions antérieures,
-- on gère la contrainte dans le code de l'application (déjà fait dans reservations/route.js)

-- ============================================
-- DONNÉES INITIALES
-- ============================================

-- Insérer des catégories par défaut
INSERT IGNORE INTO categories (name, icon) VALUES
  ('Fruits et Légumes', '🥬'),
  ('Boulangerie', '🥖'),
  ('Viande et Poisson', '🥩'),
  ('Produits Laitiers', '🥛'),
  ('Épicerie', '🛒'),
  ('Surgelés', '❄️'),
  ('Boissons', '🥤'),
  ('Pâtisserie', '🍰'),
  ('Autre', '📦');

