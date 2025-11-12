import { useState } from "react";
import useAuth from "@/utils/useAuth";

function MainComponent() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { signInWithCredentials } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      setLoading(false);
      return;
    }

    try {
      await signInWithCredentials({
        email,
        password,
        callbackUrl: "/",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin: "Impossible de démarrer la connexion. Veuillez réessayer.",
        OAuthCallback:
          "Échec de la connexion après redirection. Veuillez réessayer.",
        OAuthCreateAccount:
          "Impossible de créer un compte avec cette méthode. Essayez une autre.",
        EmailCreateAccount:
          "Cet email ne peut pas être utilisé. Il est peut-être déjà enregistré.",
        Callback:
          "Quelque chose s'est mal passé lors de la connexion. Veuillez réessayer.",
        OAuthAccountNotLinked:
          "Ce compte est lié à une méthode de connexion différente. Essayez celle-ci.",
        CredentialsSignin:
          "Email ou mot de passe incorrect. Vérifiez vos informations.",
        AccessDenied: "Vous n'avez pas l'autorisation de vous connecter.",
        Configuration:
          "La connexion ne fonctionne pas en ce moment. Veuillez réessayer plus tard.",
        Verification:
          "Votre lien de connexion a expiré. Demandez-en un nouveau.",
      };

      setError(
        errorMessages[err.message] ||
          "Quelque chose s'est mal passé. Veuillez réessayer.",
      );
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-lg">🌱</span>
              </div>
              <a
                    href="/"
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    <h1 className="text-xl font-bold text-gray-800">EcoDabali</h1>
                  </a>
              
            </div>


            {/* Actions utilisateur */}
            <div className="flex items-center space-x-4">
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
            </div>
          </div>
        </div>
      </header>
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      
      <div className="w-full max-w-md">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white">🌱</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">EcoDabali</h1>
          <p className="text-gray-600">Connectez-vous à votre compte</p>
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Email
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
                Mot de passe
              </label>
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white px-4 py-3 focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500">
                <input
                  required
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-transparent text-lg outline-none"
                  placeholder="Entrez votre mot de passe"
                />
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
              {loading ? "Connexion..." : "Se connecter"}
            </button>

            <p className="text-center text-sm text-gray-600">
              Pas encore de compte ?{" "}
              <a
                href={`/account/signup${
                  typeof window !== "undefined" ? window.location.search : ""
                }`}
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Créer un compte
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}

export default MainComponent;
