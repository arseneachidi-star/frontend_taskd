'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Briefcase, Mail, Phone, Star, FileText, Award } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ScoreGauge } from '@/components/ScoreGauge';
import { SuccessModal } from '@/components/SuccessModal';
import { Avatar } from '@/components/Avatar';
import { ErrorBox, Loading } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { fmtAmount, fmtDate, monthYear } from '@/lib/format';
import type { CandidateRow, CollaboratorProfile, Paginated, ReviewsResponse } from '@/lib/types';

// "id" = identifiant du collaborateur ; ?task=ID = tâche pour laquelle il a postulé
export default function CandidateProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const taskId = useSearchParams().get('task');
  const router = useRouter();
  const [profile, setProfile] = useState<CollaboratorProfile | null>(null);
  const [reviews, setReviews] = useState<ReviewsResponse | null>(null);
  const [candidate, setCandidate] = useState<CandidateRow | null>(null);
  const [amount, setAmount] = useState('');
  const [acceptOpen, setAcceptOpen] = useState(false); // saisie du montant convenu
  const [acceptedModal, setAcceptedModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api<CollaboratorProfile>(`/collaborators/${id}`).then(setProfile).catch((e) => setError(e.message));
    api<ReviewsResponse>(`/users/${id}/reviews`).then(setReviews).catch(() => {});
    if (taskId) {
      // Candidature (statut, score de quiz) : le back pagine, on parcourt les pages jusqu'à trouver le candidat
      (async () => {
        for (let p = 1; p <= 20; p++) {
          const r = await api<Paginated<CandidateRow>>(`/tasks/${taskId}/applications?page=${p}`);
          const found = r.data.find((c) => c.collaboratorId === Number(id));
          if (found) return setCandidate(found);
          if (p >= r.meta.totalPages) return;
        }
      })().catch(() => {});
      api<{ minBudget: number | null }>(`/tasks/${taskId}`)
        .then((t) => setAmount(String(t.minBudget ?? '')))
        .catch(() => {});
    }
  }, [id, taskId]);

  // Accepter : le montant convenu est enregistré (paiement en séquestre à la confirmation)
  const accept = async () => {
    setError('');
    try {
      await api(`/tasks/${taskId}/applications/${id}/accept`, json('POST', { agreedAmount: Number(amount) }));
      setAcceptOpen(false);
      setAcceptedModal(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  const refuse = async () => {
    setError('');
    try {
      await api(`/tasks/${taskId}/applications/${id}/refuse`, json('POST', {}));
      setStatusMessage('La candidature a été refusée.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  if (!profile) return error ? <div className="p-8"><ErrorBox message={error} /></div> : <Loading />;
  const u = profile.user;
  const pending = candidate?.status === 'SENT';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <Avatar first={u.firstName} last={u.lastName} className="w-20 h-20 text-xl" />
              <div className="space-y-1.5">
                <h1 className="text-xl font-extrabold text-slate-900">{u.firstName} {u.lastName}</h1>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{profile.cv?.function ?? u.profession}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{u.email}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{u.phoneNumber}</span>
                </p>
              </div>
            </div>
            {candidate?.quizScore != null && <ScoreGauge score={candidate.quizScore} size="lg" subLabel="quiz" />}
          </div>

          {candidate?.motivationMessage && (
            <p className="mt-5 text-xs text-slate-600 bg-slate-50 rounded-lg p-4">« {candidate.motivationMessage} »</p>
          )}

          {/* Actions : visibles seulement si la candidature est en attente */}
          {pending && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
              <button type="button" onClick={() => setAcceptOpen(true)} className="py-2.5 px-4 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold cursor-pointer">
                Accepter
              </button>
              <button type="button" onClick={refuse} className="py-2.5 px-4 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold cursor-pointer">
                Refuser
              </button>
            </div>
          )}
          {candidate && !pending && <p className="mt-4 text-xs font-semibold text-slate-500">Statut de la candidature : {candidate.status}</p>}
          {statusMessage && <p className="mt-4 text-xs font-semibold text-[#0091EA]">{statusMessage}</p>}
          <ErrorBox message={error} />

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <div className="rounded-xl bg-emerald-50/80 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-emerald-200/70 text-emerald-700 flex items-center justify-center"><FileText className="w-5 h-5" /></div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{profile.completedTasks}</p>
                <p className="text-[11px] text-slate-600">Tâches réalisées</p>
              </div>
            </div>
            <div className="rounded-xl bg-amber-50/80 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-amber-200/70 text-amber-700 flex items-center justify-center"><Award className="w-5 h-5" /></div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{profile.reviewsCount}</p>
                <p className="text-[11px] text-slate-600">Avis reçus</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-base font-extrabold text-slate-900">Notes et avis</h2>
              <span className="text-xs text-slate-400">({reviews?.meta.total ?? 0} avis)</span>
              {profile.rating != null && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {profile.rating.toFixed(1)}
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
                        {rev.author.firstName} {rev.author.lastName} <span className="font-normal text-slate-500">| {rev.author.profession}</span>
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="text-amber-400">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                        <span>{fmtDate(rev.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100 space-y-6">
            <h2 className="text-base font-extrabold text-slate-900">Portofolio</h2>
            <p className="text-xs text-slate-500 leading-relaxed">{profile.cv?.biography}</p>

            <div>
              <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">EXPERIENCES PROFESSIONELLE</h3>
              <div className="space-y-4">
                {profile.cv?.experiences.length === 0 && <p className="text-xs text-slate-400">Aucune expérience renseignée.</p>}
                {profile.cv?.experiences.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-slate-800 pl-3">
                    <p className="text-xs font-extrabold text-slate-900">{exp.name}</p>
                    <p className="text-[11px] text-slate-600">{exp.activity}</p>
                    <p className="text-[10px] text-slate-400">
                      {monthYear(exp.startDate)} - {exp.endDate ? monthYear(exp.endDate) : "Aujourd'hui"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">COMPÉTENCES</h3>
              <div className="flex flex-wrap gap-2">
                {profile.cv?.skills.map((s) => (
                  <span key={s.skill.id} className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] text-slate-600">{s.skill.name}</span>
                ))}
              </div>
            </div>

            <Link href={`/messages?to=${u.id}`} className="block text-center py-2.5 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD]">
              Envoyer un message
            </Link>
          </div>
        </div>
      </main>

      <Footer />

      {/* Saisie du montant convenu */}
      {acceptOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Montant convenu (XOF)</h3>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
            />
            <p className="text-[11px] text-slate-400">Il doit rester dans la fourchette de budget de la tâche ({fmtAmount(Number(amount))} XOF).</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setAcceptOpen(false)} className="px-5 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer">Annuler</button>
              <button type="button" onClick={accept} className="px-5 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer">Confirmer</button>
            </div>
          </div>
        </div>
      )}

      <SuccessModal
        open={acceptedModal}
        icon="check"
        title="Félicitation"
        description="Le collaborateur est sélectionné. Il a 48 h pour confirmer."
        actions={[{ label: 'Okay', variant: 'primary', onClick: () => { setAcceptedModal(false); router.push('/tracking'); } }]}
      />
    </div>
  );
}
