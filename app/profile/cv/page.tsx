'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { SuccessModal } from '@/components/SuccessModal';
import { ErrorBox } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { useCurrentUser } from '@/lib/auth';
import { MONTHS } from '@/lib/format';
import type { MyProfile, SkillDto } from '@/lib/types';

// Une expérience telle qu'éditée dans le formulaire
interface Exp {
  name: string;
  startMonth: number; // 0 = janvier
  startYear: number;
  current: boolean; // en cours : pas de date de fin
  endMonth: number;
  endYear: number;
  activity: string;
}
interface Sk {
  skillId: number;
  functionSkill: string;
}

const NOW = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => NOW - i); // 30 dernières années
const emptyExp = (): Exp => ({ name: '', startMonth: 0, startYear: NOW - 1, current: false, endMonth: 11, endYear: NOW, activity: '' });
// "AAAA-MM" attendu par le back
const ym = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}`;

const sel = 'px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white';

export default function CreateCvPage() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [roleTitle, setRoleTitle] = useState('');
  const [bio, setBio] = useState('');
  const [experiences, setExperiences] = useState<Exp[]>([]);
  const [skills, setSkills] = useState<Sk[]>([]);
  const [allSkills, setAllSkills] = useState<SkillDto[]>([]);
  const [savedModal, setSavedModal] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Liste des compétences + CV existant (pour le modifier)
  useEffect(() => {
    if (!user) return;
    api<SkillDto[]>('/skills').then(setAllSkills).catch(() => {});
    api<MyProfile>('/profile/me')
      .then((p) => {
        if (!p.cv) return;
        setRoleTitle(p.cv.function);
        setBio(p.cv.biography);
        setExperiences(
          p.cv.experiences.map((e) => {
            const s = new Date(e.startDate);
            const en = e.endDate ? new Date(e.endDate) : null;
            return {
              name: e.name,
              startMonth: s.getUTCMonth(),
              startYear: s.getUTCFullYear(),
              current: !en,
              endMonth: en ? en.getUTCMonth() : 11,
              endYear: en ? en.getUTCFullYear() : NOW,
              activity: e.activity,
            };
          }),
        );
        setSkills(p.cv.skills.map((s) => ({ skillId: s.skill.id, functionSkill: s.functionSkill })));
      })
      .catch((e) => setError(e.message));
  }, [user]);

  const patchExp = (i: number, patch: Partial<Exp>) => setExperiences(experiences.map((e, k) => (k === i ? { ...e, ...patch } : e)));
  const patchSk = (i: number, patch: Partial<Sk>) => setSkills(skills.map((s, k) => (k === i ? { ...s, ...patch } : s)));

  const save = async () => {
    setError('');
    if (!roleTitle.trim()) return setError('Entrez votre fonction.');
    if (skills.some((s) => !s.skillId || !s.functionSkill.trim())) return setError('Chaque compétence doit avoir un nom et une fonction.');
    setSaving(true);
    try {
      await api(
        '/profile/cv',
        json('PUT', {
          function: roleTitle.trim(),
          ...(bio.trim() ? { biography: bio.trim() } : {}),
          experiences: experiences.map((e) => ({
            name: e.name.trim(),
            startDate: ym(e.startYear, e.startMonth),
            ...(e.current ? {} : { endDate: ym(e.endYear, e.endMonth) }),
            ...(e.activity.trim() ? { activity: e.activity.trim() } : {}),
          })),
          skills,
        }),
      );
      setSavedModal(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/profile/complete" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-4">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Link>

        <h1 className="text-3xl font-extrabold text-slate-900">Créer votre CV</h1>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          Completer votre CV vous permettra de vous positionner auprès d&apos;un délégueur de tâche
        </p>

        <div className="max-w-md mx-auto my-8">
          <input
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="Entrer votre fonction"
            className="w-full px-4 py-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#0091EA]"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-5">Expérience</h2>
              <div className="space-y-6">
                {experiences.map((exp, i) => (
                  <div key={i} className="p-5 rounded-xl border border-slate-200 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Nom de l&apos;expérience</label>
                      <input type="text" value={exp.name} onChange={(e) => patchExp(i, { name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">Date début</label>
                        <div className="grid grid-cols-2 gap-2">
                          <select value={exp.startMonth} onChange={(e) => patchExp(i, { startMonth: Number(e.target.value) })} className={sel}>
                            {MONTHS.map((m, k) => <option key={m} value={k}>{m}</option>)}
                          </select>
                          <select value={exp.startYear} onChange={(e) => patchExp(i, { startYear: Number(e.target.value) })} className={sel}>
                            {YEARS.map((y) => <option key={y}>{y}</option>)}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">Date fin</label>
                        <div className="grid grid-cols-2 gap-2">
                          <select disabled={exp.current} value={exp.endMonth} onChange={(e) => patchExp(i, { endMonth: Number(e.target.value) })} className={sel}>
                            {MONTHS.map((m, k) => <option key={m} value={k}>{m}</option>)}
                          </select>
                          <select disabled={exp.current} value={exp.endYear} onChange={(e) => patchExp(i, { endYear: Number(e.target.value) })} className={sel}>
                            {YEARS.map((y) => <option key={y}>{y}</option>)}
                          </select>
                        </div>
                        <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-600">
                          <input type="checkbox" checked={exp.current} onChange={(e) => patchExp(i, { current: e.target.checked })} /> En cours
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Activité</label>
                      <textarea rows={3} value={exp.activity} onChange={(e) => patchExp(i, { activity: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
                    </div>
                    <button type="button" onClick={() => setExperiences(experiences.filter((_, k) => k !== i))} className="text-xs text-rose-600 cursor-pointer">Supprimer</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setExperiences([...experiences, emptyExp()])} className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer">
                <PlusCircle className="w-4 h-4" />
                <span>Ajouter une Expérience</span>
              </button>
            </section>

            <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-5">Competence</h2>
              <div className="space-y-5">
                {skills.map((sk, i) => (
                  <div key={i} className="p-5 rounded-xl border border-slate-200 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Nom de la compétence</label>
                      <select value={sk.skillId} onChange={(e) => patchSk(i, { skillId: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white">
                        <option value={0}>Choisir…</option>
                        {allSkills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Fonction</label>
                      <textarea rows={3} value={sk.functionSkill} onChange={(e) => patchSk(i, { functionSkill: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
                    </div>
                    <button type="button" onClick={() => setSkills(skills.filter((_, k) => k !== i))} className="text-xs text-rose-600 cursor-pointer">Supprimer</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setSkills([...skills, { skillId: 0, functionSkill: '' }])} className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer">
                <PlusCircle className="w-4 h-4" />
                <span>Ajouter une compétence</span>
              </button>
            </section>
          </div>

          <div className="space-y-5">
            <section className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">Biographie</h2>
              <textarea rows={7} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed focus:outline-none focus:border-[#0091EA]" />
            </section>
            <ErrorBox message={error} />
            <button type="button" onClick={save} disabled={saving} className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>

      <SuccessModal
        open={savedModal}
        icon="check"
        title="Profil enregistré"
        description="Votre CV et vos compétences sont prêts. Vous pouvez désormais postuler aux tâches disponibles."
        actions={[{ label: 'Découvrir les offres', variant: 'primary', onClick: () => router.push('/tasks') }]}
      />
    </div>
  );
}
