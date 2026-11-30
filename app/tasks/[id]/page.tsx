'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, User, Wallet, Calendar, Star, Download, Paperclip } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';
import { MOCK_OFFERS } from '@/lib/mock-data';

export default function TaskOfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const offer = MOCK_OFFERS.find((o) => o.id === id) ?? MOCK_OFFERS[0];

  const [quizModalOpen, setQuizModalOpen] = useState(searchParams.get('apply') === '1');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Link>

        {/* Carte détail de l'offre */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
          <div className="flex items-start gap-5">
            <img
              src={offer.thumbnail}
              alt={offer.title}
              className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            />
            <div className="flex-1 space-y-4">
              <h1 className="text-lg font-extrabold text-slate-900">{offer.title}</h1>
              <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                {offer.description}
              </p>

              <div>
                <p className="text-xs font-bold text-slate-800 mb-2">Compétences voulues</p>
                <div className="flex flex-wrap gap-2">
                  {offer.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-8 text-xs">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Délégueur de tâche</p>
                    <p className="font-bold text-slate-800">{offer.delegatorName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Budget</p>
                    <p className="font-bold text-slate-800">
                      {offer.currency} {offer.budgetMin} - {offer.budgetMax}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Deadline de tâche</p>
                    <p className="font-bold text-slate-800">{offer.deadline}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setQuizModalOpen(true)}
                  className="px-12 py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Postuler
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Colonnes basses : Notes et avis / Pièces jointes */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-base font-extrabold text-slate-900">
                Notes et avis de collaboration
              </h2>
              <span className="text-xs text-slate-400">(54 avis)</span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                4.0
              </span>
            </div>

            <div className="space-y-6">
              {offer.reviews.map((rev) => (
                <div key={rev.id} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.authorAvatar}
                      alt={rev.authorName}
                      className="w-10 h-10 rounded-full object-cover bg-slate-200"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {rev.authorName}{' '}
                        <span className="font-normal text-slate-500">| {rev.authorRole}</span>
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="text-amber-400">
                          {'★'.repeat(rev.rating)}
                          {'☆'.repeat(5 - rev.rating)}
                        </span>
                        <span>{rev.date}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
            <h2 className="text-base font-extrabold text-slate-900 mb-6">Pièces jointes</h2>
            <div className="space-y-4">
              {offer.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between text-xs py-2 border-b border-slate-100 last:border-0"
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <Paperclip className="w-3.5 h-3.5 text-[#0091EA]" />
                    <span className="text-[#0091EA]">{att.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert(`Téléchargement de ${att.name}`)}
                    aria-label={`Télécharger ${att.name}`}
                    className="text-slate-400 hover:text-[#0091EA] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Modale Quiz test (5.jpeg) */}
      <SuccessModal
        open={quizModalOpen}
        icon="quiz"
        title="Quiz test"
        description="Vous serez soumis à un petit test pour affirmer vos compétences"
        actions={[
          {
            label: 'Okay',
            variant: 'primary',
            onClick: () => router.push('/quiz/q-1'),
          },
        ]}
      />
    </div>
  );
}
