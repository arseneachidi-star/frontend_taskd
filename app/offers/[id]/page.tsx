'use client';

import Image from 'next/image';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Wallet, Layers, Star, MoreHorizontal } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ScoreGauge } from '@/components/ScoreGauge';
import { Avatar } from '@/components/Avatar';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { fmtAmount, fmtDate, OFFER_STATUS, TASK_STATUS, thumbFor } from '@/lib/format';
import type { CandidateRow, OwnerOfferDetail, Paginated } from '@/lib/types';

export default function OfferDetailDelegatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [offer, setOffer] = useState<OwnerOfferDetail | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<number | null>(null);
  const [candidates, setCandidates] = useState<CandidateRow[]>([]);
  const [candidatesTaskId, setCandidatesTaskId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Chargement de l'offre et de ses tâches
  const loadOffer = useCallback(() => {
    api<OwnerOfferDetail>(`/offers/${id}`)
      .then((o) => {
        setOffer(o);
        setActiveTaskId((cur) => cur ?? o.tasks[0]?.id ?? null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(loadOffer, [loadOffer]);

  // Chargement des candidats de la tâche active
  useEffect(() => {
    if (activeTaskId === null) return;

    let alive = true;

    api<Paginated<CandidateRow>>(`/tasks/${activeTaskId}/applications`)
      .then((r) => {
        if (!alive) return;
        setCandidates(r.data);
        setCandidatesTaskId(activeTaskId);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });

    return () => {
      alive = false;
    };
  }, [activeTaskId]);

  // Publier ou annuler la tâche active
  const act = async (action: 'publish' | 'cancel') => {
    if (!activeTaskId) return;

    setError('');

    try {
      await api(`/tasks/${activeTaskId}/${action}`, json('POST'));
      loadOffer();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  if (loading) return <Loading />;
  if (!offer) return <ErrorBox message={error || 'Offre introuvable'} />;

  const activeTask = offer.tasks.find((t) => t.id === activeTaskId) ?? null;
  const activeCandidates = candidatesTaskId === activeTaskId ? candidates : [];

  const skills = [...new Set(offer.tasks.flatMap((t) => t.skills.map((s) => s.skill.name)))];
  const deadlines = offer.tasks.filter((t) => t.status !== 'CANCELLED').map((t) => t.deadline).sort();
  const available = offer.tasks.filter((t) => ['PUBLISHED', 'SELECTING'].includes(t.status)).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex justify-end mb-8">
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
              <Image src={thumbFor(offer.id)} alt={offer.name} className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            width={64} height={64}
          />
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">
                  {offer.name}{' '}
                  <span className="ml-2 px-2.5 py-0.5 rounded-full bg-[#E6F4FD] text-[10px] font-semibold text-[#0091EA] align-middle">
                    {OFFER_STATUS[offer.status] ?? offer.status}
                  </span>
                </h1>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{offer.description}</p>
              </div>
            </div>

            <div className="space-y-3 shrink-0">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Wallet className="w-4 h-4 text-slate-500" />
                <span>
                  {offer.currency} {fmtAmount(offer.minBudget)} - {fmtAmount(offer.maxBudget)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 max-w-[230px]">
                {skills.map((s) => (
                  <span key={s} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600">
                    {s}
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
                <p className="font-bold text-slate-800">{fmtDate(deadlines[0])}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              <div>
                <p className="text-[10px] text-emerald-600">tâches disponibles:</p>
                <p className="font-bold text-slate-800">{String(available).padStart(2, '0')}</p>
              </div>
            </div>
          </div>
        </div>

        <ErrorBox message={error} />

        {offer.tasks.length === 0 && (
          <Empty text="Cette offre n'a pas encore de tâche. Cliquez sur « Ajouter une tâche »." />
        )}

        {/* Onglets des tâches */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-b border-slate-200">
          {offer.tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => setActiveTaskId(task.id)}
              className={`pb-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                task.id === activeTaskId
                  ? 'text-[#0091EA] border-[#0091EA]'
                  : 'text-slate-400 border-transparent hover:text-slate-700'
              }`}
            >
              {task.name}
            </button>
          ))}
        </div>

        {/* Carte de la tâche active */}
        {activeTask && (
          <div className="mt-6 bg-white rounded-2xl p-6 border border-[#0091EA] shadow-xs flex flex-col md:flex-row justify-between gap-6">
            <div className="flex-1 space-y-2.5">
              <h2 className="text-base font-extrabold text-slate-900">
                {activeTask.name}{' '}
                <span className="ml-2 px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 align-middle">
                  {TASK_STATUS[activeTask.status] ?? activeTask.status}
                </span>
              </h2>

              <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{activeTask.description}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {activeTask.skills.map((sk) => (
                  <span key={sk.skill.id} className="px-2.5 py-0.5 rounded-full border border-[#0091EA]/40 text-[#0091EA] text-[10px] font-medium">
                    {sk.skill.name}
                  </span>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                {activeTask.status === 'DRAFT' && (
                  <button
                    type="button"
                    onClick={() => act('publish')}
                    className="px-6 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer"
                  >
                    Publier la tâche
                  </button>
                )}

                {['DRAFT', 'PUBLISHED', 'SELECTING'].includes(activeTask.status) && (
                  <button
                    type="button"
                    onClick={() => act('cancel')}
                    className="px-6 py-2 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold cursor-pointer"
                  >
                    Annuler la tâche
                  </button>
                )}

                <Link href="/tracking" className="px-6 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold">
                  Suivi
                </Link>
              </div>
            </div>

            <div className="shrink-0 space-y-2 text-right">
              <div className="flex items-center justify-end gap-2 text-xs font-extrabold text-slate-900">
                <Wallet className="w-4 h-4 text-slate-500" />
                <span>
                  XOF {fmtAmount(activeTask.minBudget)} - {fmtAmount(activeTask.maxBudget)}
                </span>
                <MoreHorizontal className="w-4 h-4 text-slate-400" />
              </div>

              <p className="text-[11px] text-slate-400">Deadline de tâche</p>
              <p className="text-xs font-bold text-slate-800">{fmtDate(activeTask.deadline)}</p>
              <p className="text-[11px] text-slate-400">{activeTask.placesCount} place(s)</p>
            </div>
          </div>
        )}

        {/* Candidats */}
        {activeTask && candidatesTaskId === activeTaskId && activeCandidates.length === 0 && (
          <Empty text="Aucun candidat pour cette tâche pour le moment." />
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeCandidates.map((cand) => {
            const u = cand.collaborator.user;

            return (
              <div key={cand.collaboratorId} className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <Avatar first={u.firstName} last={u.lastName} className="w-14 h-14 text-sm rounded-xl" />

                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {u.firstName} {u.lastName}
                        </h3>

                        <p className="text-[11px] text-slate-500">{cand.collaborator.cv?.function ?? u.profession}</p>

                        <div className="flex items-center gap-1 text-xs font-bold text-slate-800 mt-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{cand.rating != null ? cand.rating.toFixed(1) : '—'}</span>
                          <span className="text-slate-400 font-normal">({cand.reviewsCount} avis)</span>
                        </div>
                      </div>
                    </div>

                    {cand.quizScore != null && <ScoreGauge score={cand.quizScore} size="sm" />}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed mt-4">
                    {cand.motivationMessage || cand.collaborator.cv?.biography}
                  </p>
                </div>

                <Link
                  href={`/candidates/${cand.collaboratorId}?task=${cand.taskId}`}
                  className="mt-5 w-full py-2.5 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold text-center transition-colors"
                >
                  Voir plus
                </Link>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
