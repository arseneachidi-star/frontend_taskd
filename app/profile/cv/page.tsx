'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { SuccessModal } from '@/components/SuccessModal';

export default function CreateCvPage() {
  const router = useRouter();
  const [roleTitle, setRoleTitle] = useState('');
  const [bio, setBio] = useState(
    'Expert passionné par le développement web, la sécurité applicative et l’architecture logicielle.'
  );
  const [experiences, setExperiences] = useState([
    {
      title: 'Conception de site web',
      startMonth: 'Décembre',
      startYear: '2022',
      endMonth: 'Novembre',
      endYear: '2023',
      activity: 'Conception de site web et intégration responsive.',
    },
  ]);
  const [skills, setSkills] = useState([
    { name: 'Conception de site web', functionLabel: 'Développement Front-End & UI' },
  ]);
  const [savedModal, setSavedModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/profile/complete"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Link>

        <h1 className="text-3xl font-extrabold text-slate-900">Créer votre CV</h1>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          Completer votre CV vous permettra de vous positionner auprès d&apos;un délégueur de tâche
        </p>

        {/* Entrer votre fonction */}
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
          {/* Colonne gauche (2/3) : Expérience + Compétence */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-5">Expérience</h2>

              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <div key={index} className="p-5 rounded-xl border border-slate-200 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Nom de l&apos;expérience
                      </label>
                      <input
                        type="text"
                        value={exp.title}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[index].title = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">Date début</label>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={exp.startMonth}
                            onChange={(e) => {
                              const updated = [...experiences];
                              updated[index].startMonth = e.target.value;
                              setExperiences(updated);
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            <option>Janvier</option>
                            <option>Décembre</option>
                          </select>
                          <select
                            value={exp.startYear}
                            onChange={(e) => {
                              const updated = [...experiences];
                              updated[index].startYear = e.target.value;
                              setExperiences(updated);
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            <option>2022</option>
                            <option>2023</option>
                            <option>2024</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">Date fin</label>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={exp.endMonth}
                            onChange={(e) => {
                              const updated = [...experiences];
                              updated[index].endMonth = e.target.value;
                              setExperiences(updated);
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            <option>Novembre</option>
                            <option>Décembre</option>
                          </select>
                          <select
                            value={exp.endYear}
                            onChange={(e) => {
                              const updated = [...experiences];
                              updated[index].endYear = e.target.value;
                              setExperiences(updated);
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            <option>2023</option>
                            <option>2024</option>
                            <option>2025</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Activité</label>
                      <textarea
                        rows={3}
                        value={exp.activity}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[index].activity = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setExperiences([
                    ...experiences,
                    {
                      title: '',
                      startMonth: 'Janvier',
                      startYear: '2024',
                      endMonth: 'Décembre',
                      endYear: '2025',
                      activity: '',
                    },
                  ])
                }
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Ajouter une Expérience</span>
              </button>
            </section>

            {/* Compétence */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-5">Competence</h2>

              <div className="space-y-5">
                {skills.map((skill, idx) => (
                  <div key={idx} className="p-5 rounded-xl border border-slate-200 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Nom de la compétence
                      </label>
                      <input
                        type="text"
                        value={skill.name}
                        onChange={(e) => {
                          const updated = [...skills];
                          updated[idx].name = e.target.value;
                          setSkills(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Fonction</label>
                      <textarea
                        rows={3}
                        value={skill.functionLabel}
                        onChange={(e) => {
                          const updated = [...skills];
                          updated[idx].functionLabel = e.target.value;
                          setSkills(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSkills([...skills, { name: '', functionLabel: '' }])}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Ajouter une compétence</span>
              </button>
            </section>
          </div>

          {/* Colonne droite (1/3) : Biographie + Enregistrer */}
          <div className="space-y-5">
            <section className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">Biographie</h2>
              <textarea
                rows={7}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed focus:outline-none focus:border-[#0091EA]"
              />
            </section>

            <button
              type="button"
              onClick={() => setSavedModal(true)}
              className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>

      <SuccessModal
        open={savedModal}
        icon="check"
        title="Profil enregistré"
        description="Votre CV et vos compétences sont prêts. Vous pouvez désormais postuler aux tâches disponibles."
        actions={[
          {
            label: 'Découvrir les offres',
            variant: 'primary',
            onClick: () => router.push('/tasks'),
          },
        ]}
      />
    </div>
  );
}
