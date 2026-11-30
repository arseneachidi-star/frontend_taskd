'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, Wallet, Layers, Star, MoreHorizontal } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ScoreGauge } from '@/components/ScoreGauge';
import { MOCK_OFFERS, MOCK_CANDIDATES } from '@/lib/mock-data';

export default function OfferDetailDelegatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const offer = MOCK_OFFERS.find((o) => o.id === id) ?? MOCK_OFFERS[0];
  const tasks = offer.tasks.length > 0 ? offer.tasks : MOCK_OFFERS[0].tasks;
  const [activeTaskId, setActiveTaskId] = useState(tasks[0]?.id ?? 'task-1');

  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? tasks[0];
  const candidates = activeTask?.candidates ?? MOCK_CANDIDATES;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Barre top : recherche + Ajouter une tâche */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Recherche votre offre"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs"
            />
          </div>

          <Link
            href={`/offers/${offer.id}/tasks/new`}
            className="px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold text-center"
          >
            Ajouter une tâche
          </Link>
        </div>

        {/* Carte résumé de l'offre */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="flex items-start gap-4 flex-1">
              <img
                src={offer.thumbnail}
                alt={offer.title}
                className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
              />
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">{offer.title}</h1>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {offer.description}
                </p>
              </div>
            </div>

            <div className="space-y-3 shrink-0">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Wallet className="w-4 h-4 text-slate-500" />
                <span>
                  XOF {offer.budgetMin} - {offer.budgetMax}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-w-[230px]">
                {offer.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-8 text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400">Deadline de la tâche</p>
                <p className="font-bold text-slate-800">{offer.deadline}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              <div>
                <p className="text-[10px] text-emerald-600">tâches disponibles:</p>
                <p className="font-bold text-slate-800">0{tasks.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Onglets des tâches associées */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-b border-slate-200">
          {tasks.map((task) => {
            const active = task.id === activeTask.id;
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => setActiveTaskId(task.id)}
                className={`pb-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0091EA] border-[#0091EA]'
                    : 'text-slate-400 border-transparent hover:text-slate-700'
                }`}
              >
                {task.title}
              </button>
            );
          })}
        </div>

        {/* Carte de la tâche active */}
        {activeTask && (
          <div className="mt-6 bg-white rounded-2xl p-6 border border-[#0091EA] shadow-xs flex flex-col md:flex-row justify-between gap-6">
            <div className="flex items-start gap-4 flex-1">
              <img
                src="/images/task-thumb.jpg"
                alt={activeTask.title}
                className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
              />
              <div className="space-y-2.5">
                <h2 className="text-base font-extrabold text-slate-900">{activeTask.title}</h2>
                <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                  {activeTask.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeTask.skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-0.5 rounded-full border border-[#0091EA]/40 text-[#0091EA] text-[10px] font-medium"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 space-y-2 text-right">
              <div className="flex items-center justify-end gap-2 text-xs font-extrabold text-slate-900">
                <Wallet className="w-4 h-4 text-slate-500" />
                <span>
                  XOF {activeTask.budgetMin} - {activeTask.budgetMax}
                </span>
                <MoreHorizontal className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-[11px] text-slate-400">Deadline de tâche</p>
              <p className="text-xs font-bold text-slate-800">{activeTask.deadline}</p>
            </div>
          </div>
        )}

        {/* Grille des candidats (2 colonnes) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {candidates.map((cand) => (
            <div
              key={cand.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={cand.avatar}
                      alt={cand.fullName}
                      className="w-14 h-14 rounded-xl object-cover bg-slate-200"
                    />
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{cand.fullName}</h3>
                      <p className="text-[11px] text-slate-500">{cand.roleTitle}</p>
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-800 mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{cand.rating.toFixed(1)}</span>
                        <span className="text-slate-400 font-normal">({cand.reviewsCount} avis)</span>
                      </div>
                    </div>
                  </div>

                  <ScoreGauge score={cand.quizScore} size="sm" />
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mt-4">{cand.bio}</p>
              </div>

              <Link
                href={`/candidates/${cand.id}`}
                className="mt-5 w-full py-2.5 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold text-center transition-colors"
              >
                Voir plus
              </Link>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
