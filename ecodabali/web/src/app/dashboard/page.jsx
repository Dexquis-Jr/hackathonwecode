import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

function MainComponent() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchUserData();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserData = async () => {
    try {
      setLoading(true);

      // Récupérer les produits de l'utilisateur (si commerçant)
      const productsResponse = await fetch(`/api/products?sellerId=${user.id}`);
      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        setProducts(productsData.products);
      }

      // Récupérer les réservations
      const reservationsResponse = await fetch("/api/reservations");
      if (reservationsResponse.ok) {
        const reservationsData = await reservationsResponse.json();
        setReservations(reservationsData.reservations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Profil incomplet
          </h2>
          <p className="text-gray-600 mb-6">
            Vous devez compléter votre profil pour accéder au tableau de bord.
          </p>
          <a
            href="/onboarding"
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700"
          >
            Compléter mon profil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <a href="/" className="flex items-center">
                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white text-lg">🌱</span>
                </div>
                <h1 className="text-xl font-bold text-gray-800">EcoDabali</h1>
              </a>
            </div>

            <nav className="flex items-center space-x-6">
              <a href="/" className="text-gray-600 hover:text-gray-800">
                Découvrir
              </a>
              <a href="/dashboard" className="text-green-600 font-medium">
                Tableau de bord
              </a>
              <a
                href="/account/logout"
                className="text-gray-600 hover:text-gray-800"
              >
                Déconnexion
              </a>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête du tableau de bord */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Tableau de bord
          </h1>
          <p className="text-gray-600">Bienvenue, {user.name} !</p>
        </div>

        {/* Onglets */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("overview")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "overview"
                    ? "border-green-500 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Vue d'ensemble
              </button>

              {profile.role === "commercant" && (
                <button
                  onClick={() => setActiveTab("products")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "products"
                      ? "border-green-500 text-green-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Mes produits
                </button>
              )}

              <button
                onClick={() => setActiveTab("reservations")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "reservations"
                    ? "border-green-500 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {profile.role === "commercant"
                  ? "Réservations reçues"
                  : "Mes réservations"}
              </button>
            </nav>
          </div>
        </div>

        {/* Contenu des onglets */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {profile.role === "commercant" && (
                <>
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <span className="text-green-600 text-xl">📦</span>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">
                          Produits actifs
                        </p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {products.length}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <span className="text-yellow-600 text-xl">⏳</span>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">
                          Réservations
                        </p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {reservations.length}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <span className="text-blue-600 text-xl">⭐</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Note moyenne
                    </p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {profile.rating > 0 ? profile.rating.toFixed(1) : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Actions rapides
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <a
                  href="/"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
                >
                  <span className="text-2xl mr-3">🔍</span>
                  <div>
                    <p className="font-medium text-gray-800">
                      Découvrir des produits
                    </p>
                    <p className="text-sm text-gray-600">
                      Parcourir les invendus disponibles
                    </p>
                  </div>
                </a>

                {profile.role === "commercant" && (
                  <a
                    href="/products/new"
                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
                  >
                    <span className="text-2xl mr-3">➕</span>
                    <div>
                      <p className="font-medium text-gray-800">
                        Ajouter un produit
                      </p>
                      <p className="text-sm text-gray-600">
                        Publier un nouvel invendu
                      </p>
                    </div>
                  </a>
                )}

                <a
                  href="/profile"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
                >
                  <span className="text-2xl mr-3">👤</span>
                  <div>
                    <p className="font-medium text-gray-800">Mon profil</p>
                    <p className="text-sm text-gray-600">
                      Modifier mes informations
                    </p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        )}

        {activeTab === "products" && profile.role === "commercant" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Mes produits
              </h2>
              <a
                href="/products/new"
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
              >
                Ajouter un produit
              </a>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-6 h-6 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Chargement...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Aucun produit
                </h3>
                <p className="text-gray-600 mb-6">
                  Vous n'avez pas encore publié de produits.
                </p>
                <a
                  href="/products/new"
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700"
                >
                  Publier mon premier produit
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-lg shadow overflow-hidden"
                  >
                    <div className="h-48 bg-gray-100">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <span className="text-4xl">
                            {product.category_icon || "📦"}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        {product.title}
                      </h3>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-lg font-bold text-green-600">
                          {product.reduced_price}€
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.status === "disponible"
                              ? "bg-green-100 text-green-800"
                              : product.status === "reserve"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">
                        Quantité: {product.quantity}
                      </p>
                      <div className="flex space-x-2">
                        <a
                          href={`/products/${product.id}`}
                          className="flex-1 bg-gray-100 text-gray-800 py-2 px-3 rounded text-center text-sm hover:bg-gray-200"
                        >
                          Voir
                        </a>
                        <a
                          href={`/products/${product.id}/edit`}
                          className="flex-1 bg-green-600 text-white py-2 px-3 rounded text-center text-sm hover:bg-green-700"
                        >
                          Modifier
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "reservations" && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {profile.role === "commercant"
                ? "Réservations reçues"
                : "Mes réservations"}
            </h2>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-6 h-6 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Chargement...</p>
              </div>
            ) : reservations.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Aucune réservation
                </h3>
                <p className="text-gray-600">
                  {profile.role === "commercant"
                    ? "Vous n'avez pas encore reçu de réservations."
                    : "Vous n'avez pas encore fait de réservations."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="bg-white rounded-lg shadow p-6"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                        {reservation.product_image ? (
                          <img
                            src={reservation.product_image}
                            alt={reservation.product_title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <span className="text-xl">📦</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {reservation.product_title}
                        </h3>
                        <p className="text-gray-600 mb-2">
                          {profile.role === "commercant"
                            ? `Réservé par ${reservation.buyer_name}`
                            : `Chez ${reservation.business_name || reservation.seller_name}`}
                        </p>
                        <div className="flex items-center space-x-4">
                          <span className="text-lg font-bold text-green-600">
                            {reservation.reduced_price}€
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              reservation.status === "en_attente"
                                ? "bg-yellow-100 text-yellow-800"
                                : reservation.status === "confirmee"
                                  ? "bg-green-100 text-green-800"
                                  : reservation.status === "annulee"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {reservation.status}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(
                              reservation.created_at,
                            ).toLocaleDateString("fr-FR")}
                          </span>
                        </div>
                        {reservation.message && (
                          <p className="text-sm text-gray-600 mt-2 italic">
                            "{reservation.message}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MainComponent;
