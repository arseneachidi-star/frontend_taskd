'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';

export default function QuizResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const score = Number(searchParams.get('score') ?? 65);
  const [selectionModalOpen, setSelectionModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 text-center">
        {/* Couronne de laurier dorée */}
        <div className="mx-auto w-44 h-44 rounded-full bg-amber-50 flex flex-col items-center justify-center border-4 border-amber-300 shadow-xs">
          <span className="text-5xl">🏆</span>
          <span className="mt-2 px-4 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold uppercase tracking-wider">
            Bravo
          </span>
        </div>

        <h1 className="mt-8 text-2xl font-extrabold text-slate-900">Votre score:</h1>
        <p className="text-3xl font-extrabold mt-1">
          <span className="text-[#0091EA]">{score}</span>
          <span className="text-slate-900">/100</span>
        </p>

        <p className="mt-4 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Le score est en pourcentage. Si votre score dépasse 50% des résultats vous avez de forte chances d&apos;être recruté. L&apos;offreur vous fera un retour si il vous sélectionne dans tous les cas.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="w-full sm:w-56 py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold transition-colors"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/tasks"
            className="w-full sm:w-56 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors"
          >
            Retour aux offres
          </Link>
        </div>

        {/* Bouton démo pour déclencher la modale de sélection (2.jpeg) */}
        <div className="mt-10">
          <button
            type="button"
            onClick={() => setSelectionModalOpen(true)}
            className="text-[11px] text-slate-400 underline hover:text-[#0091EA] cursor-pointer"
          >
            Simuler la notification d&apos;acceptation du délégueur
          </button>
        </div>
      </main>

      <Footer />

      {/* Modale Félicitation sélection collaborateur (2.jpeg) */}
      <SuccessModal
        open={selectionModalOpen}
        icon="medal"
        title="Félicitation"
        description={
          <>
            Vous venez d&apos;être selectionner par{' '}
            <strong className="text-slate-900">KAKPA Karis</strong> pour l&apos;offre{' '}
            <span className="text-[#0091EA] font-semibold">Conception de site Web</span>
          </>
        }
        actions={[
          {
            label: 'Accepter',
            variant: 'primary',
            onClick: () => router.push('/tracking'),
          },
          {
            label: 'Annuler',
            variant: 'outline',
            onClick: () => setSelectionModalOpen(false),
          },
        ]}
      />
    </div>
  );
}
