import { useState } from "react";
import useAuth from "@/utils/useAuth";

function MainComponent() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("consommateur");

  const { signUpWithCredentials } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !name) {
      setError("Veuillez remplir tous les champs obligatoires");
      setLoading(false);
      return;
    }

    try {
      // Stocker le rôle dans localStorage pour l'onboarding
      localStorage.setItem("pendingRole", role);

      await signUpWithCredentials({
        email,
        password,
        name,
        callbackUrl: "/onboarding",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin:
          "Impossible de démarrer l'inscription. Veuillez réessayer.",
        OAuthCallback:
          "Échec de l'inscription après redirection. Veuillez réessayer.",
        OAuthCreateAccount:
          "Impossible de créer un compte avec cette méthode. Essayez une autre.",
        EmailCreateAccount:
          "Cet email ne peut pas être utilisé. Il est peut-être déjà enregistré.",
        Callback:
          "Quelque chose s'est mal passé lors de l'inscription. Veuillez réessayer.",
        OAuthAccountNotLinked:
          "Ce compte est lié à une méthode de connexion différente. Essayez celle-ci.",
        CredentialsSignin:
          "Email ou mot de passe invalide. Si vous avez déjà un compte, essayez de vous connecter.",
        AccessDenied: "Vous n'avez pas l'autorisation de vous inscrire.",
        Configuration:
          "L'inscription ne fonctionne pas en ce moment. Veuillez réessayer plus tard.",
        Verification:
          "Votre lien d'inscription a expiré. Demandez-en un nouveau.",
      };

      setError(
        errorMessages[err.message] ||
          "Quelque chose s'est mal passé. Veuillez réessayer.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white">🌱</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">EcoDabali</h1>
          <p className="text-gray-600">
            Rejoignez la communauté éco-responsable
          </p>
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Nom complet *
              </label>
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white px-4 py-3 focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500">
                <input
                  required
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Entrez votre nom complet"
                  className="w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Email *
              </label>
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white px-4 py-3 focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500">
                <input
                  required
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Entrez votre email"
                  className="w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Mot de passe *
              </label>
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white px-4 py-3 focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500">
                <input
                  required
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-transparent text-lg outline-none"
                  placeholder="Créez un mot de passe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Je suis un(e) *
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
              {loading ? "Création du compte..." : "Créer mon compte"}
            </button>

            <p className="text-center text-sm text-gray-600">
              Déjà un compte ?{" "}
              <a
                href={`/account/signin${
                  typeof window !== "undefined" ? window.location.search : ""
                }`}
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Se connecter
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MainComponent;
