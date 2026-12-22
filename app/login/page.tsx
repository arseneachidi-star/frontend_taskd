'use client';

import Image from 'next/image';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { api, setToken, ApiError } from '@/lib/api'; // client vers le back
import { homeFor, type Role } from '@/lib/auth'; // page d'accueil selon les rôles

// Réponse du back à POST /auth/login
interface LoginResponse {
  token: string;
  expiresAt: string;
  user: { id: number; firstName: string; lastName: string; roles: Role[] };
}

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // true pendant l'appel au back

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // empêche le rechargement de la page
    // Contrôle rapide côté front (le back revérifie de toute façon)
    if (!identifier.trim() || !password.trim()) {
      setError('Veuillez renseigner votre identifiant et votre mot de passe.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      // "identifier" = e-mail OU nom d'utilisateur
      const res = await api<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setToken(res.token); // on garde le jeton pour les prochains appels
      // Collaborateur -> liste des offres ; délégueur -> mes offres
      router.push(homeFor(res.user.roles));
    } catch (err) {
      // Message du back (ex : "Identifiant ou mot de passe incorrect")
      setError(err instanceof ApiError ? err.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false); // on réactive le bouton
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </Link>

          <h1 className="text-3xl font-extrabold text-slate-900">Connectez vous</h1>
          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            Bienvenue à vous. Accédez maintenant à votre univers
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Image
              src="/images/3d-cloud-login.png"
              alt="Illustration connexion TaskD"
              className="w-72 sm:w-80 h-auto object-contain"
            width={320} height={320}
          />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Nom d&apos;utilisateur ou email
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Ex. jim.hessanon@gmail.com"
                className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>

            <p className="text-center text-xs text-slate-500 pt-2">
              Pas encore inscrit?{' '}
              <Link href="/register" className="text-[#0091EA] font-semibold hover:underline">
                Inscrivez-vous ici
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
