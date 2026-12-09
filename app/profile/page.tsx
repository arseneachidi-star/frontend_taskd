'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Mail, Phone, Star, FileText, Award } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Avatar } from '@/components/Avatar';
import { ErrorBox, Loading } from '@/components/StateMessage';
import { api } from '@/lib/api';
import { useCurrentUser } from '@/lib/auth';
import { monthYear } from '@/lib/format';
import type { CollaboratorProfile } from '@/lib/types';

// Consultation de son propre profil (lecture seule) avant de le modifier
export default function MyProfilePage() {
  const { user } = useCurrentUser();
  const [profile, setProfile] = useState<CollaboratorProfile | null>(null);
  const [error, setError] = useState('');

  // Même endpoint que le profil public vu par un délégueur
  useEffect(() => {
    if (!user) return;
    api<CollaboratorProfile>(`/collaborators/${user.id}`)
      .then(setProfile)
      .catch((e) => setError(e.message));
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <ErrorBox message={error} />
        {!profile && !error && <Loading />}

        {profile && (
          <>
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <Avatar first={profile.user.firstName} last={profile.user.lastName} className="w-20 h-20 text-xl" />
                  <div className="space-y-1.5">
                    <h1 className="text-xl font-extrabold text-slate-900">{profile.user.firstName} {profile.user.lastName}</h1>
                    <p className="flex items-center gap-2 text-xs text-slate-600"><Briefcase className="w-3.5 h-3.5 text-slate-400" />{profile.cv?.function ?? profile.user.profession}</p>
                    <p className="flex items-center gap-2 text-xs text-slate-600"><Mail className="w-3.5 h-3.5 text-slate-400" />{profile.user.email}</p>
                    <p className="flex items-center gap-2 text-xs text-slate-600"><Phone className="w-3.5 h-3.5 text-slate-400" />{profile.user.phoneNumber}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link href="/profile/complete" className="px-5 py-2.5 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD]">Modifier mes profils</Link>
                  <Link href="/profile/cv" className="px-5 py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold">Modifier mon CV</Link>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                <div className="rounded-xl bg-emerald-50/80 p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-emerald-200/70 text-emerald-700 flex items-center justify-center"><FileText className="w-5 h-5" /></div>
                  <div><p className="text-lg font-extrabold text-slate-900">{profile.completedTasks}</p><p className="text-[11px] text-slate-600">Tâches réalisées</p></div>
                </div>
                <div className="rounded-xl bg-amber-50/80 p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-amber-200/70 text-amber-700 flex items-center justify-center"><Award className="w-5 h-5" /></div>
                  <div><p className="text-lg font-extrabold text-slate-900">{profile.reviewsCount}</p><p className="text-[11px] text-slate-600">Avis reçus</p></div>
                </div>
                <div className="rounded-xl bg-orange-50/80 p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-orange-200/70 text-orange-700 flex items-center justify-center"><Star className="w-5 h-5" /></div>
                  <div><p className="text-lg font-extrabold text-slate-900">{profile.rating != null ? profile.rating.toFixed(1) : '—'}</p><p className="text-[11px] text-slate-600">Note moyenne</p></div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100 space-y-5">
                <h2 className="text-base font-extrabold text-slate-900">Profils métiers</h2>
                {profile.jobProfiles.length === 0 && <p className="text-xs text-slate-400">Aucun profil métier renseigné.</p>}
                <div className="space-y-2">
                  {[...profile.jobProfiles].sort((a, b) => a.rank - b.rank).map((j, i) => (
                    <div key={j.id} className="flex items-center rounded-lg bg-slate-50 overflow-hidden">
                      <span className="w-9 h-10 bg-[#E6F4FD] text-[#0091EA] font-bold text-xs flex items-center justify-center">{i + 1}</span>
                      <span className="px-3 text-sm font-bold text-slate-900">{j.title}</span>
                    </div>
                  ))}
                </div>

                <h2 className="text-base font-extrabold text-slate-900 pt-2">Biographie</h2>
                <p className="text-xs text-slate-500 leading-relaxed">{profile.cv?.biography || 'Aucune biographie.'}</p>
              </section>

              <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100 space-y-6">
                <div>
                  <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">EXPERIENCES PROFESSIONELLE</h3>
                  <div className="space-y-4">
                    {(profile.cv?.experiences.length ?? 0) === 0 && <p className="text-xs text-slate-400">Aucune expérience.</p>}
                    {profile.cv?.experiences.map((exp) => (
                      <div key={exp.id} className="border-l-2 border-slate-800 pl-3">
                        <p className="text-xs font-extrabold text-slate-900">{exp.name}</p>
                        <p className="text-[11px] text-slate-600">{exp.activity}</p>
                        <p className="text-[10px] text-slate-400">{monthYear(exp.startDate)} - {exp.endDate ? monthYear(exp.endDate) : "Aujourd'hui"}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[11px] font-extrabold text-[#0091EA] tracking-wider uppercase mb-4">COMPÉTENCES</h3>
                  <div className="space-y-3">
                    {(profile.cv?.skills.length ?? 0) === 0 && <p className="text-xs text-slate-400">Aucune compétence.</p>}
                    {profile.cv?.skills.map((s) => (
                      <div key={s.skill.id}>
                        <p className="text-xs font-bold text-slate-900">{s.skill.name}</p>
                        <p className="text-[11px] text-slate-500">{s.functionSkill}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
