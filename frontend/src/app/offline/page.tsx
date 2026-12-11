import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-100 flex items-center justify-center">
          <svg
            className="w-10 h-10 text-amber-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-stone-900 mb-2">
          Vous êtes hors ligne
        </h1>
        <p className="text-stone-600 mb-8">
          Pas de connexion Internet détectée. Vérifiez votre réseau mobile ou Wi-Fi,
          puis réessayez. Les pages déjà visitées restent accessibles.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
        >
          Réessayer
        </Link>
        <p className="text-xs text-stone-400 mt-8">
          Burkina Ferme · Gérez votre ferme, récoltez plus !
        </p>
      </div>
    </div>
  );
}