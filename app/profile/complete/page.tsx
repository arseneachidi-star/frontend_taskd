'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, PlusCircle } from 'lucide-react';

export default function CompleteProfilePage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<string[]>([
    'Expert en sécurité informatique',
    'Informaticien réseau',
  ]);
  const [newProfile, setNewProfile] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAddProfile = () => {
    if (!newProfile.trim()) return;
    setProfiles([...profiles, newProfile.trim()]);
    setNewProfile('');
    setAdding(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </Link>

          <h1 className="text-3xl font-extrabold text-slate-900">Completez votre profil</h1>
          <p className="text-sm text-slate-500 mt-2 max-w-sm leading-relaxed">
            Completer votre profil vous permettra de vous positionner auprès d&apos;un délégueur de tâche
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <img
              src="/images/3d-profile-cards.png"
              alt="Illustration profils métiers"
              className="w-72 sm:w-80 h-auto object-contain"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 sm:p-10">
          <div className="space-y-3">
            {profiles.map((label, idx) => (
              <Link
                key={idx}
                href="/profile/cv"
                className="flex items-center justify-between rounded-xl overflow-hidden bg-slate-50 hover:bg-[#E6F4FD]/60 border border-slate-100 transition-colors group"
              >
                <div className="flex items-center">
                  <span className="w-11 h-12 bg-[#E6F4FD] text-[#0091EA] font-bold text-sm flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="px-4 text-sm font-bold text-slate-900">{label}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 mr-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>

          {adding ? (
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newProfile}
                onChange={(e) => setNewProfile(e.target.value)}
                placeholder="Intitulé du profil métier..."
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0091EA]"
              />
              <button
                type="button"
                onClick={handleAddProfile}
                className="px-4 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer"
              >
                Ajouter
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajouter un profil</span>
            </button>
          )}

          <div className="mt-12 grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => router.push('/register')}
              className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] transition-colors cursor-pointer"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={() => router.push('/profile/cv')}
              className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
