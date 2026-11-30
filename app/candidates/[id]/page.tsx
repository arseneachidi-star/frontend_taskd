'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Mail,
  Phone,
  Star,
  FileText,
  Award,
  Clock,
} from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ScoreGauge } from '@/components/ScoreGauge';
import { SuccessModal } from '@/components/SuccessModal';
import { MOCK_CANDIDATES } from '@/lib/mock-data';

export default function CandidateProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const candidate = MOCK_CANDIDATES.find((c) => c.id === id) ?? MOCK_CANDIDATES[0];
  const [acceptedModal, setAcceptedModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/offers/offer-1"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Link>

        {/* Carte principale candidat */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={candidate.avatar}
                alt={candidate.fullName}
                className="w-20 h-20 rounded-full object-cover bg-slate-200 shrink-0"
              />
              <div className="space-y-1.5">
                <h1 className="text-xl font-extrabold text-slate-900">{candidate.fullName}</h1>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.roleTitle}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.email}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.phone}</span>
                </p>
              </div>
            </div>

            <ScoreGauge score={candidate.quizScore} size="lg" subLabel="quiz" />
          </div>

          {/* Boutons d'action : Accepter / Nouveau quiz / Refuser */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
            <button
              type="button"
              onClick={() => setAcceptedModal(true)}
              className="py-2.5 px-4 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold cursor-pointer"
            >
              Accepter
            </button>
            <button
              type="button"
              onClick={() =>
                setStatusMessage('Une invitation à un nouveau test quiz a été envoyée au candidat.')
              }
              className="py-2.5 px-4 rounded-lg bg-[#1D547A] hover:bg-[#164261] text-white text-xs font-semibold cursor-pointer"
            >
              Nouveau quiz
            </button>
            <button
              type="button"
              onClick={() => setStatusMessage('La candidature a été refusée.')}
              className="py-2.5 px-4 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold cursor-pointer"
            >
              Refuser
            </button>
          </div>

          {statusMessage && (
            <p className="mt-4 text-xs font-semibold text-[#0091EA]">{statusMessage}</p>
          )}

          {/* 3 Cartes statistiques colorées */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            <div className="rounded-xl bg-emerald-50/80 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-emerald-200/70 text-emerald-700 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{candidate.completedTasks}</p>
                <p className="text-[11px] text-slate-600">Tâches réalisées</p>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/80 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-amber-200/70 text-amber-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{candidate.recommendations}</p>
                <p className="text-[11px] text-slate-600">Recommandations</p>
              </div>
            </div>

            <div className="rounded-xl bg-orange-50/80 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-orange-200/70 text-orange-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{candidate.workedHours}</p>
                <p className="text-[11px] text-slate-600">Heures de travail</p>
              </div>
            </div>
          </div>
        </div>

        {/* Colonnes basses : Notes et avis (gauche) / Portfolio & CV (droite) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-base font-extrabold text-slate-900">Notes et avis</h2>
              <span className="text-xs text-slate-400">({candidate.reviewsCount} avis)</span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {candidate.rating.toFixed(1)}
              </span>
            </div>

            <div className="space-y-6">
              {candidate.reviews.map((rev) => (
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

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Portofolio</h2>
              <button
                type="button"
                onClick={() => alert('Téléchargement du CV au format PDF...')}
                className="px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer"
              >
                Télécharger CV
              </button>
            </div>

            <div>
              <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">
                EXPERIENCES PROFESSIONELLE
              </h3>
              <div className="space-y-4">
                {candidate.experiences.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-slate-800 pl-3">
                    <p className="text-xs font-extrabold text-slate-900">{exp.company}</p>
                    <p className="text-[11px] text-slate-600">{exp.role}</p>
                    <p className="text-[10px] text-slate-400">{exp.period}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">
                FORMATION ACADEMIQUE
              </h3>
              <div className="space-y-4">
                {candidate.education.map((edu) => (
                  <div key={edu.id} className="border-l-2 border-slate-800 pl-3">
                    <p className="text-xs font-extrabold text-slate-900">{edu.institution}</p>
                    <p className="text-[11px] text-slate-600">{edu.degree}</p>
                    <p className="text-[10px] text-slate-400">{edu.period}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Modale Félicitation ajout collaborateur (d.jpeg) */}
      <SuccessModal
        open={acceptedModal}
        icon="check"
        title="Félicitation"
        description="Vous venez d’ajouter un collaborateur à votre niche de travail"
        actions={[
          {
            label: 'Okay',
            variant: 'primary',
            onClick: () => {
              setAcceptedModal(false);
              router.push('/tracking');
            },
          },
        ]}
      />
    </div>
  );
}
