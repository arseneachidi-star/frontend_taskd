'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ErrorBox } from '@/components/StateMessage';
import { api, json } from '@/lib/api';

export default function QuizResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); // id de la tâche
  const router = useRouter();
  const searchParams = useSearchParams();
  const score = Number(searchParams.get('score') ?? 0);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  // Candidature directe à la tâche après le quiz
  const apply = async () => {
    setSending(true);
    setError('');
    try {
      await api(`/tasks/${id}/applications`, json('POST', {}));
      router.push('/applications');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 text-center">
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

        <ErrorBox message={error} />

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/tasks"
            className="w-full sm:w-56 py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold transition-colors"
          >
            Retour aux offres
          </Link>
          <button
            type="button"
            onClick={apply}
            disabled={sending}
            className="w-full sm:w-56 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {sending ? 'Envoi…' : 'Postuler à cette tâche'}
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
