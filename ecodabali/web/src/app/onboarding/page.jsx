import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

function MainComponent() {
  const { data: user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Données du profil
  const [role, setRole] = useState("consommateur");
  const [phone, setPhone] = useState("");
  const [locationAddress, setLocationAddress] = useState("");
  const [description, setDescription] = useState("");

  // Données spécifiques aux commerçants
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessHours, setBusinessHours] = useState("");

  useEffect(() => {
    // Récupérer le rôle depuis localStorage
    if (typeof window !== "undefined") {
      const pendingRole = localStorage.getItem("pendingRole");
      if (pendingRole) {
        setRole(pendingRole);
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!phone || !locationAddress) {
      setError("Veuillez remplir tous les champs obligatoires");
      setLoading(false);
      return;
    }

    if (role === "commercant" && (!businessName || !businessType)) {
      setError("Veuillez remplir les informations de votre commerce");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          phone,
          location_address: locationAddress,
          description,
          business_name: role === "commercant" ? businessName : null,
          business_type: role === "commercant" ? businessType : null,
          business_hours: role === "commercant" ? businessHours : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la création du profil");
      }

      // Nettoyer localStorage
      localStorage.removeItem("pendingRole");

      setSuccess(true);

      // Rediriger vers l'accueil après 2 secondes
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la création du profil. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Vous devez être connecté pour accéder à cette page.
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
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Profil créé !
          </h2>
          <p className="text-gray-600">Redirection vers l'accueil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white">🌱</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Bienvenue sur EcoDabali !
          </h1>
          <p className="text-gray-600">Complétez votre profil pour commencer</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          <div className="space-y-6">
            {/* Sélection du rôle */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Votre rôle
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("consommateur")}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    role === "consommateur"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <div className="text-2xl mb-2">🛒</div>
                  <div className="font-medium">Consommateur</div>
                  <div className="text-xs">Acheter des invendus</div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("commercant")}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    role === "commercant"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <div className="text-2xl mb-2">🏪</div>
                  <div className="font-medium">Commerçant</div>
                  <div className="text-xs">Vendre mes invendus</div>
                </button>
              </div>
            </div>

            {/* Informations de base */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: +225 01 02 03 04 05"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Localisation *
                </label>
                <input
                  type="text"
                  value={locationAddress}
                  onChange={(e) => setLocationAddress(e.target.value)}
                  placeholder="Ex: Cocody, Abidjan"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Parlez-nous un peu de vous..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none resize-none"
              />
            </div>

            {/* Informations spécifiques aux commerçants */}
            {role === "commercant" && (
              <div className="border-t pt-6 space-y-6">
                <h3 className="text-lg font-semibold text-gray-800">
                  Informations de votre commerce
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Nom du commerce *
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ex: Épicerie Chez Fatou"
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Type de commerce *
                    </label>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                      required
                    >
                      <option value="">Sélectionnez</option>
                      <option value="Épicerie">Épicerie</option>
                      <option value="Boulangerie">Boulangerie</option>
                      <option value="Boucherie">Boucherie</option>
                      <option value="Poissonnerie">Poissonnerie</option>
                      <option value="Fruits et légumes">
                        Fruits et légumes
                      </option>
                      <option value="Restaurant">Restaurant</option>
                      <option value="Supermarché">Supermarché</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Horaires d'ouverture
                  </label>
                  <input
                    type="text"
                    value={businessHours}
                    onChange={(e) => setBusinessHours(e.target.value)}
                    placeholder="Ex: Lun-Sam 8h-18h, Dim 9h-15h"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-green-600 px-4 py-3 text-base font-medium text-white transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Création du profil..." : "Finaliser mon profil"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MainComponent;
