import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

function ProductCard({ product }) {
  const discountPercent = Math.round(
    ((product.original_price - product.reduced_price) /
      product.original_price) *
      100,
  );
  const timeLeft = new Date(product.expiry_date) - new Date();
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image du produit */}
      <div className="relative h-48 bg-gray-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="text-4xl">{product.category_icon || "📦"}</span>
          </div>
        )}

        {/* Badge de réduction */}
        <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-bold">
          -{discountPercent}%
        </div>

        {/* Badge EcoCommerçant */}
        {product.eco_badge && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs">
            🌱 EcoCommerçant
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-800 text-lg leading-tight">
            {product.title}
          </h3>
          <div className="text-right ml-2">
            <div className="text-lg font-bold text-green-600">
              {product.reduced_price}€
            </div>
            <div className="text-sm text-gray-500 line-through">
              {product.original_price}€
            </div>
          </div>
        </div>

        {product.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        {/* Informations du vendeur */}
        <div className="flex items-center mb-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2">
            <span className="text-green-600 text-sm">🏪</span>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-800">
              {product.business_name || product.seller_name}
            </div>
            {product.seller_rating > 0 && (
              <div className="flex items-center text-xs text-gray-500">
                <span className="text-yellow-400 mr-1">⭐</span>
                {product.seller_rating.toFixed(1)} ({product.total_reviews}{" "}
                avis)
              </div>
            )}
          </div>
        </div>

        {/* Informations de temps et quantité */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <span>Quantité: {product.quantity}</span>
          <span className={hoursLeft < 24 ? "text-red-500 font-medium" : ""}>
            {hoursLeft < 1 ? "Expire bientôt" : `${hoursLeft}h restantes`}
          </span>
        </div>

        {/* Bouton de réservation */}
        <button
          onClick={() => (window.location.href = `/products/${product.id}`)}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Voir le produit
        </button>
      </div>
    </div>
  );
}

function MainComponent() {
  const { data: user, loading: userLoading } = useUser();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategory, maxPrice]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok)
        throw new Error("Erreur lors du chargement des catégories");
      const data = await response.json();
      setCategories(data.categories);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedCategory !== "all")
        params.append("category", selectedCategory);
      if (maxPrice) params.append("maxPrice", maxPrice);

      const response = await fetch(`/api/products?${params}`);
      if (!response.ok)
        throw new Error("Erreur lors du chargement des produits");
      const data = await response.json();
      setProducts(data.products);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des produits");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-lg">🌱</span>
              </div>
              <h1 className="text-xl font-bold text-gray-800">EcoDabali</h1>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <a href="/" className="text-green-600 font-medium">
                Découvrir
              </a>
              {user && (
                <>
                  <a
                    href="/dashboard"
                    className="text-gray-600 hover:text-gray-800"
                  >
                    Tableau de bord
                  </a>
                  <a
                    href="/profile"
                    className="text-gray-600 hover:text-gray-800"
                  >
                    Profil
                  </a>
                </>
              )}
            </nav>

            {/* Actions utilisateur */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600">
                    Bonjour, {user.name}
                  </span>
                  <a
                    href="/account/logout"
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Déconnexion
                  </a>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <a
                    href="/account/signin"
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Connexion
                  </a>
                  <a
                    href="/account/signup"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                  >
                    S'inscrire
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Réduisons le gaspillage ensemble
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Découvrez des produits de qualité à prix réduits et soutenez les
            commerçants locaux
          </p>

          {/* Barre de recherche */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex rounded-lg overflow-hidden shadow-lg">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher des produits, commerces..."
                className="flex-1 px-6 py-4 text-gray-800 text-lg outline-none"
              />
              <button
                type="submit"
                className="bg-green-700 hover:bg-green-800 px-8 py-4 text-white font-medium transition-colors"
              >
                Rechercher
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Filtres */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Filtre par catégorie */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                Catégorie:
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
              >
                <option value="all">Toutes</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtre par prix */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                Prix max:
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="€"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-20 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
              />
            </div>

            {/* Statistiques */}
            <div className="ml-auto text-sm text-gray-600">
              {products.length} produit{products.length !== 1 ? "s" : ""}{" "}
              disponible{products.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
      </section>

      {/* Liste des produits */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des produits...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchProducts}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Réessayer
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Aucun produit trouvé
            </h3>
            <p className="text-gray-600 mb-6">
              Essayez de modifier vos critères de recherche ou revenez plus
              tard.
            </p>
            {!user && (
              <a
                href="/account/signup"
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700"
              >
                Rejoindre EcoDabali
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mr-2">
                  <span className="text-white">🌱</span>
                </div>
                <span className="text-lg font-bold">EcoDabali</span>
              </div>
              <p className="text-gray-300">
                La plateforme qui connecte commerçants et consommateurs pour
                réduire le gaspillage alimentaire en Côte d'Ivoire.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Liens utiles</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="/" className="hover:text-white">
                    Découvrir
                  </a>
                </li>
                <li>
                  <a href="/account/signup" className="hover:text-white">
                    Devenir membre
                  </a>
                </li>
                <li>
                  <a href="/dashboard" className="hover:text-white">
                    Tableau de bord
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <p className="text-gray-300">
                Une initiative pour une Côte d'Ivoire plus durable et solidaire.
              </p>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 EcoDabali. Ensemble pour moins de gaspillage.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default MainComponent;
