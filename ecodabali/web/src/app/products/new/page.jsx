import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import useUpload from "@/utils/useUpload";

function MainComponent() {
  const { data: user, loading: userLoading } = useUser();
  const [upload, { loading: uploading }] = useUpload();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Données du formulaire
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [reducedPrice, setReducedPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [expiryDate, setExpiryDate] = useState("");
  const [locationAddress, setLocationAddress] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    fetchCategories();

    // Définir la date minimale (demain)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split("T")[0];
    setExpiryDate(minDate);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);

    try {
      const result = await upload({
        reactNativeAsset: {
          file: file,
          name: file.name,
          mimeType: file.type,
        },
      });

      if (result.error) {
        throw new Error(result.error);
      }

      setImageUrl(result.url);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du téléchargement de l'image");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validation
    if (!title || !originalPrice || !reducedPrice || !quantity || !expiryDate) {
      setError("Veuillez remplir tous les champs obligatoires");
      setLoading(false);
      return;
    }

    if (parseFloat(reducedPrice) >= parseFloat(originalPrice)) {
      setError("Le prix réduit doit être inférieur au prix original");
      setLoading(false);
      return;
    }

    if (new Date(expiryDate) <= new Date()) {
      setError("La date d'expiration doit être dans le futur");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          category_id: categoryId || null,
          original_price: parseFloat(originalPrice),
          reduced_price: parseFloat(reducedPrice),
          quantity: parseInt(quantity),
          expiry_date: expiryDate,
          location_address: locationAddress,
          image_url: imageUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la création du produit",
        );
      }

      const data = await response.json();
      setSuccess(true);

      // Rediriger vers le produit créé après 2 secondes
      setTimeout(() => {
        window.location.href = `/products/${data.product.id}`;
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Vous devez être connecté pour ajouter un produit.
          </p>
          <a
            href="/account/signin"
            className="text-green-600 hover:text-green-700 font-medium"
          >
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Produit créé !
          </h2>
          <p className="text-gray-600">Redirection vers votre produit...</p>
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

            <nav className="flex items-center space-x-4">
              <a
                href="/dashboard"
                className="text-gray-600 hover:text-gray-800"
              >
                ← Tableau de bord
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

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Publier un invendu
          </h1>
          <p className="text-gray-600">
            Aidez à réduire le gaspillage en vendant vos produits invendus
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-md p-8"
        >
          <div className="space-y-6">
            {/* Image du produit */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Photo du produit
              </label>
              <div className="flex items-center space-x-4">
                <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Aperçu"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <span className="text-3xl">📷</span>
                    </div>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {uploading ? "Téléchargement..." : "Choisir une photo"}
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG jusqu'à 5MB
                  </p>
                </div>
              </div>
            </div>

            {/* Informations de base */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Nom du produit *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Pain de campagne"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Catégorie
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                >
                  <option value="">Sélectionnez une catégorie</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez votre produit..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none resize-none"
              />
            </div>

            {/* Prix et quantité */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Prix original (€) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="10.00"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Prix réduit (€) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={reducedPrice}
                  onChange={(e) => setReducedPrice(e.target.value)}
                  placeholder="5.00"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Quantité *
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>
            </div>

            {/* Aperçu de la réduction */}
            {originalPrice &&
              reducedPrice &&
              parseFloat(reducedPrice) < parseFloat(originalPrice) && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <span className="text-green-600 text-lg mr-2">💰</span>
                    <div>
                      <p className="text-green-800 font-medium">
                        Réduction de{" "}
                        {Math.round(
                          ((parseFloat(originalPrice) -
                            parseFloat(reducedPrice)) /
                            parseFloat(originalPrice)) *
                            100,
                        )}
                        %
                      </p>
                      <p className="text-green-600 text-sm">
                        Les clients économiseront{" "}
                        {(
                          parseFloat(originalPrice) - parseFloat(reducedPrice)
                        ).toFixed(2)}
                        €
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* Date et localisation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Date limite de vente *
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Localisation
                </label>
                <input
                  type="text"
                  value={locationAddress}
                  onChange={(e) => setLocationAddress(e.target.value)}
                  placeholder="Ex: Cocody, Abidjan"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-4 border border-red-200">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {/* Boutons */}
            <div className="flex space-x-4 pt-6">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading || uploading}
                className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? "Publication..." : "Publier mon invendu"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MainComponent;
