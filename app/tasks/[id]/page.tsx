'use client';

import Image from 'next/image';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Wallet, Calendar, Star, Download, Paperclip, Users } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';
import { Avatar } from '@/components/Avatar';
import { ErrorBox, Loading } from '@/components/StateMessage';
import { api, downloadFile, json } from '@/lib/api';
import { fmtAmount, fmtDate, levelLabel, thumbFor } from '@/lib/format';
import type { PublicOfferDetail, PublicTask, ReviewsResponse } from '@/lib/types';

// Ici "id" = identifiant de l'OFFRE (les tâches de l'offre sont listées en dessous)
export default function TaskOfferDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [offer, setOffer] = useState<PublicOfferDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewsResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Tâche pour laquelle la fenêtre "Postuler" est ouverte
  const [applyTask, setApplyTask] = useState<PublicTask | null>(null);
  const [motivation, setMotivation] = useState('');
  const [sending, setSending] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [quizTask, setQuizTask] = useState<PublicTask | null>(null); // modale "Quiz test"
  const [done, setDone] = useState(false); // modale "Candidature envoyée"

  // Chargement de l'offre puis des avis sur le délégueur
  useEffect(() => {
    api<PublicOfferDetail>(`/marketplace/offers/${id}`)
      .then((o) => {
        setOffer(o);

        // Si l'offre n'existe pas, on ne charge pas les avis.
        if (!o) return;

        api<ReviewsResponse>(`/users/${o.delegator.id}/reviews`)
          .then(setReviews)
          .catch(() => {});
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Clic sur "Postuler" : si un quiz existe, on passe d'abord par lui
  const startApply = (task: PublicTask) => {
    setApplyError('');
    setMotivation('');
    if (task.hasQuiz) setQuizTask(task);
    else setApplyTask(task);
  };

  // Envoi de la candidature
  const submit = async () => {
    if (!applyTask) return;
    setSending(true);
    setApplyError('');
    try {
      await api(`/tasks/${applyTask.id}/applications`, json('POST', motivation.trim() ? { motivationMessage: motivation.trim() } : {}));
      setApplyTask(null);
      setDone(true);
    } catch (e) {
      setApplyError(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loading />;
  if (!offer) return <ErrorBox message={error || 'Offre introuvable'} />;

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
            <Image src={thumbFor(offer.id)} alt={offer.name} className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            width={64} height={64}
          />
            <div className="flex-1 space-y-4">
              <h1 className="text-lg font-extrabold text-slate-900">{offer.name}</h1>
              <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{offer.description}</p>

              <div className="pt-2 flex flex-wrap gap-8 text-xs">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Délégueur de tâche</p>
                    <p className="font-bold text-slate-800">
                      {offer.delegator.firstName} {offer.delegator.lastName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Budget</p>
                    <p className="font-bold text-slate-800">
                      {offer.currency} {fmtAmount(offer.minBudget)} - {fmtAmount(offer.maxBudget)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tâches de l'offre : on postule tâche par tâche */}
        <h2 className="mt-8 mb-4 text-base font-extrabold text-slate-900">Tâches de l&apos;offre</h2>
        <div className="space-y-5">
          {offer.tasks.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100">
              <div className="flex flex-col md:flex-row md:justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <h3 className="text-sm font-extrabold text-slate-900">{t.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {t.skills.map((s) => (
                      <span key={s.skill.id} className="px-3 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600">
                        {s.skill.name}
                      </span>
                    ))}
                    {t.requiredLevel && (
                      <span className="px-3 py-1 rounded-full bg-[#E6F4FD] text-[11px] font-medium text-[#0091EA]">
                        {levelLabel(t.requiredLevel)}
                      </span>
                    )}
                  </div>

                  {/* Pièces jointes de la tâche */}
                  {t.files.length > 0 && (
                    <div className="pt-2 space-y-1">
                      {t.files.map((f) => (
                        <div key={f.id} className="flex items-center justify-between text-xs max-w-sm">
                          <span className="flex items-center gap-2 font-bold text-[#0091EA]">
                            <Paperclip className="w-3.5 h-3.5" />
                            {f.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => downloadFile(f.id, f.name).catch((e) => setError(e.message))}
                            aria-label={`Télécharger ${f.name}`}
                            className="text-slate-400 hover:text-[#0091EA] cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shrink-0 space-y-2 text-xs md:text-right">
                  <p className="font-extrabold text-slate-900">
                    {offer.currency} {fmtAmount(t.minBudget)} - {fmtAmount(t.maxBudget)}
                  </p>
                  <p className="flex md:justify-end items-center gap-1 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" /> {fmtDate(t.deadline)}
                  </p>
                  <p className="flex md:justify-end items-center gap-1 text-slate-500">
                    <Users className="w-3.5 h-3.5" /> {t.placesLeft} place(s) restante(s)
                  </p>
                  <button
                    type="button"
                    disabled={t.placesLeft <= 0}
                    onClick={() => startApply(t)}
                    className="px-10 py-2 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {t.placesLeft <= 0 ? 'Complet' : 'Postuler'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ErrorBox message={error} />

        {/* Notes et avis sur le délégueur */}
        <div className="mt-8 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-base font-extrabold text-slate-900">Notes et avis de collaboration</h2>
            <span className="text-xs text-slate-400">({reviews?.meta.total ?? 0} avis)</span>
            {reviews?.average != null && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {reviews.average.toFixed(1)}
              </span>
            )}
          </div>
          <div className="space-y-6">
            {reviews?.data.length === 0 && <p className="text-xs text-slate-400">Aucun avis pour le moment.</p>}
            {reviews?.data.map((rev) => (
              <div key={rev.id} className="space-y-2">
                <div className="flex items-center gap-3">
                  <Avatar first={rev.author.firstName} last={rev.author.lastName} />
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {rev.author.firstName} {rev.author.lastName}{' '}
                      <span className="font-normal text-slate-500">| {rev.author.profession}</span>
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="text-amber-400">
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(5 - rev.rating)}
                      </span>
                      <span>{fmtDate(rev.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />

      {/* Fenêtre de candidature (message de motivation facultatif) */}
      {applyTask && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Postuler : {applyTask.name}</h3>
            <textarea
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              rows={5}
              maxLength={1000}
              placeholder="Message de motivation (facultatif)"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0091EA]"
            />
            <ErrorBox message={applyError} />
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setApplyTask(null)} className="px-6 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer">
                Annuler
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={sending}
                className="px-6 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {sending ? 'Envoi…' : 'Envoyer ma candidature'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale Quiz test : le quiz est passé avant de postuler */}
      <SuccessModal
        open={!!quizTask}
        icon="quiz"
        title="Quiz test"
        description="Vous serez soumis à un petit test pour affirmer vos compétences"
        actions={[
          { label: 'Okay', variant: 'primary', onClick: () => router.push(`/quiz/${quizTask!.id}`) },
          { label: 'Postuler sans le quiz', variant: 'outline', onClick: () => { setApplyTask(quizTask); setQuizTask(null); } },
        ]}
      />

      {/* Confirmation */}
      <SuccessModal
        open={done}
        icon="check"
        title="Candidature envoyée"
        description="Le délégueur examinera votre candidature."
        actions={[{ label: 'Voir mes candidatures', variant: 'primary', onClick: () => router.push('/applications') }]}
      />
    </div>
  );
}
