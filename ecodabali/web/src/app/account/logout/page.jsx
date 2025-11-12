import useAuth from "@/utils/useAuth";

function MainComponent() {
  const { signOut } = useAuth();
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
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
          <p className="text-gray-600">À bientôt !</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Déconnexion
          </h2>
          <p className="text-gray-600 mb-6">
            Êtes-vous sûr de vouloir vous déconnecter ?
          </p>

          <button
            onClick={handleSignOut}
            className="w-full rounded-lg bg-green-600 px-4 py-3 text-base font-medium text-white transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Se déconnecter
          </button>

          <a
            href="/"
            className="block mt-4 text-sm text-gray-600 hover:text-gray-800"
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;
