import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

function MainComponent({ params }) {
  const { id } = params;
  const { data: user, loading: userLoading } = useUser();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Produit non trouvé");
        }
        throw new Error("Erreur lors du chargement du produit");
      }
      const data = await response.json();
      setProduct(data.product);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReservation = async () => {
    if (!user) {
      window.location.href =
        "/account/signin?callbackUrl=" +
        encodeURIComponent(window.location.pathname);
      return;
    }

    setReserving(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          seller_id: product.seller_id,
          message: "Je suis intéressé(e) par ce produit.",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la réservation");
      }

      alert("Réservation envoyée ! Le commerçant va être notifié.");
      fetchProduct(); // Recharger pour voir le nouveau statut
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setReserving(false);
    }
  };

  const handleWhatsAppContact = () => {
    if (product.seller_phone) {
      const message = encodeURIComponent(
        `Bonjour, je suis intéressé(e) par votre produit "${product.title}" sur EcoDabali.`,
      );
      const whatsappUrl = `https://wa.me/${product.seller_phone.replace(/[^0-9]/g, "")}?text=${message}`;
      window.open(whatsappUrl, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du produit...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oups !</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <a
            href="/"
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700"
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const discountPercent = Math.round(
    ((product.original_price - product.reduced_price) /
      product.original_price) *
      100,
  );
  const timeLeft = new Date(product.expiry_date) - new Date();
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  const daysLeft = Math.floor(hoursLeft / 24);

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

            <nav className="flex items-center space-x-4">
              <a href="/" className="text-gray-600 hover:text-gray-800">
                ← Retour
              </a>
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
                <a
                  href="/account/signin"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                >
                  Se connecter
                </a>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image du produit */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-8xl">
                    {product.category_icon || "📦"}
                  </span>
                </div>
              )}

              {/* Badge de réduction */}
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-2 rounded-full font-bold">
                -{discountPercent}%
              </div>

              {/* Badge EcoCommerçant */}
              {product.eco_badge && (
                <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-2 rounded-full text-sm">
                  🌱 EcoCommerçant
                </div>
              )}
            </div>
          </div>

          {/* Informations du produit */}
          <div className="space-y-6">
            {/* Titre et prix */}
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {product.title}
              </h1>
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-green-600">
                  {product.reduced_price}€
                </span>
                <span className="text-xl text-gray-500 line-through">
                  {product.original_price}€
                </span>
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-medium">
                  Économisez{" "}
                  {(product.original_price - product.reduced_price).toFixed(2)}€
                </span>
              </div>
            </div>

            {/* Statut et urgence */}
            <div className="flex items-center space-x-4">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  product.status === "disponible"
                    ? "bg-green-100 text-green-800"
                    : product.status === "reserve"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                }`}
              >
                {product.status === "disponible"
                  ? "✅ Disponible"
                  : product.status === "reserve"
                    ? "⏳ Réservé"
                    : "❌ Vendu"}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  hoursLeft < 24
                    ? "bg-red-100 text-red-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {daysLeft > 0
                  ? `${daysLeft} jour${daysLeft > 1 ? "s" : ""} restant${daysLeft > 1 ? "s" : ""}`
                  : hoursLeft > 0
                    ? `${hoursLeft}h restantes`
                    : "Expire bientôt"}
              </span>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Description
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Détails */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-500">
                  Quantité disponible
                </span>
                <p className="font-semibold">{product.quantity}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Catégorie</span>
                <p className="font-semibold">
                  {product.category_icon}{" "}
                  {product.category_name || "Non spécifiée"}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Date limite</span>
                <p className="font-semibold">
                  {new Date(product.expiry_date).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Localisation</span>
                <p className="font-semibold">
                  {product.location_address ||
                    product.seller_location ||
                    "Non spécifiée"}
                </p>
              </div>
            </div>

            {/* Actions */}
            {product.status === "disponible" && (
              <div className="space-y-3">
                <button
                  onClick={handleReservation}
                  disabled={reserving}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {reserving
                    ? "Réservation en cours..."
                    : "🛒 Réserver ce produit"}
                </button>

                {product.seller_phone && (
                  <button
                    onClick={handleWhatsAppContact}
                    className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                  >
                    💬 Contacter via WhatsApp
                  </button>
                )}
              </div>
            )}

            {product.status === "reserve" && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 font-medium">
                  Ce produit est actuellement réservé.
                </p>
              </div>
            )}

            {product.status === "vendu" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">
                  Ce produit a été vendu.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Informations du vendeur */}
        <div className="mt-12 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            À propos du vendeur
          </h2>

          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-2xl">🏪</span>
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800">
                {product.business_name || product.seller_name}
              </h3>
              {product.business_type && (
                <p className="text-gray-600 mb-2">{product.business_type}</p>
              )}

              {product.seller_rating > 0 && (
                <div className="flex items-center mb-2">
                  <span className="text-yellow-400 mr-1">⭐</span>
                  <span className="font-medium">
                    {product.seller_rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500 ml-1">
                    ({product.total_reviews} avis)
                  </span>
                  {product.eco_badge && (
                    <span className="ml-3 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                      🌱 EcoCommerçant
                    </span>
                  )}
                </div>
              )}

              {product.business_hours && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Horaires:</span>{" "}
                  {product.business_hours}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Produits similaires */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Autres produits disponibles
          </h2>
          <div className="text-center py-8 text-gray-500">
            <p>Découvrez d'autres produits sur la page d'accueil</p>
            <a
              href="/"
              className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              Voir tous les produits
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainComponent;
