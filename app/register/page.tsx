'use client';

import Image from 'next/image';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { api, setToken, ApiError } from '../../lib/api'; // client vers le back

type Role = 'DELEGATOR' | 'COLLABORATOR';

// Classes communes des champs (évite de les répéter)
const INPUT =
  'w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]';
const LABEL = 'block text-xs font-bold text-slate-800 mb-1.5';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    lastName: '',
    firstName: '',
    username: '',        // nom d'utilisateur (obligatoire côté back)
    phone: '',
    email: '',
    profession: '',
    password: '',
    confirmPassword: '', // confirmation du mot de passe
    acceptCgu: false,    // case CGU
  });
  // Rôles choisis (au moins un)
  const [roles, setRoles] = useState<Role[]>(['COLLABORATOR']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // true pendant l'appel au back

  // Ajoute ou retire un rôle quand on coche / décoche
  const toggleRole = (role: Role) => {
    setRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // pas de rechargement de page

    // Contrôles rapides côté front (le back revérifie tout)
    if (
      !form.lastName || !form.firstName || !form.username || !form.phone ||
      !form.email || !form.profession || !form.password
    ) {
      setError('Veuillez remplir tous les champs pour continuer.');
      return;
    }
    // Même règle que le back : 8 caractères, une majuscule, une minuscule, un chiffre
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password)) {
      setError('Mot de passe : 8 caractères minimum avec une majuscule, une minuscule et un chiffre.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (roles.length === 0) {
      setError('Choisissez au moins un rôle.');
      return;
    }
    if (!form.acceptCgu) {
      setError('Vous devez accepter les CGU.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      // 1) Création du compte (phone -> phoneNumber, espaces retirés)
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          lastName: form.lastName,
          firstName: form.firstName,
          username: form.username,
          profession: form.profession,
          phoneNumber: form.phone.replace(/\s/g, ''),
          email: form.email,
          password: form.password,
          confirmPassword: form.confirmPassword,
          roles,
          acceptCgu: form.acceptCgu,
        }),
      });

      // 2) Le back ne renvoie pas de jeton à l'inscription : on connecte l'utilisateur
      const res = await api<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: form.email, password: form.password }),
      });
      setToken(res.token);

      // 3) Suite du parcours : collaborateur -> compléter son profil ; délégueur seul -> mes offres
      router.push(roles.includes('COLLABORATOR') ? '/profile/complete' : '/offers');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false);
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

          <h1 className="text-3xl font-extrabold text-slate-900">Inscrivez-vous ici</h1>
          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            Devenez l&apos;un des incontournables dans votre domaine
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Image
              src="/images/3d-rocket-register.png"
              alt="Illustration inscription fusée TaskD"
              className="w-72 sm:w-80 h-auto object-contain"
            width={320} height={320}
          />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={LABEL}>Nom</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  placeholder="Ex. HESSANON"
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>Prénoms</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  placeholder="Ex. Jim"
                  className={INPUT}
                />
              </div>
            </div>

            <div>
              <label className={LABEL}>Nom d&apos;utilisateur</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Ex. jim.hessanon"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Téléphone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+229 61 00 00 00"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nom@domaine.com"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Profession</label>
              <input
                type="text"
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="Ex. Expert en cybersécurité"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Mot de passe</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Confirmer le mot de passe</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className={INPUT}
              />
            </div>

            {/* Choix du ou des rôles */}
            <div>
              <p className={LABEL}>Je souhaite</p>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={roles.includes('COLLABORATOR')}
                  onChange={() => toggleRole('COLLABORATOR')}
                />
                Réaliser des tâches
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                <input
                  type="checkbox"
                  checked={roles.includes('DELEGATOR')}
                  onChange={() => toggleRole('DELEGATOR')}
                />
                Déléguer des tâches
              </label>
            </div>

            {/* Acceptation des CGU */}
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={form.acceptCgu}
                onChange={(e) => setForm({ ...form, acceptCgu: e.target.checked })}
              />
              J&apos;accepte les conditions générales d&apos;utilisation
            </label>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Création…' : 'Continuer'}
            </button>

            <p className="text-center text-xs text-slate-500 pt-1">
              Déjà inscrit?{' '}
              <Link href="/login" className="text-[#0091EA] font-semibold hover:underline">
                Connectez-vous ici
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
