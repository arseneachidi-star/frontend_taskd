'use client';

import Image from 'next/image';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, PlusCircle, UploadCloud, X } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';
import { ErrorBox } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { LEVELS } from '@/lib/format';
import type { SkillDto } from '@/lib/types';

// Question du quiz telle qu'éditée (une seule bonne réponse par question : règle du back)
interface QOption { id: number; text: string; correct: boolean }
interface QQuestion { id: number; text: string; duration: number; options: QOption[] }

let uid = 1; // identifiants locaux pour les clés React
const newQuestion = (): QQuestion => ({
  id: uid++,
  text: '',
  duration: 30,
  options: [
    { id: uid++, text: '', correct: true },
    { id: uid++, text: '', correct: false },
  ],
});

// Ici "id" = identifiant de l'offre à laquelle on ajoute la tâche
export default function TaskWizardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: offerId } = use(params);
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const createdTaskId = useRef<number | null>(null); // évite de recréer la tâche si une étape suivante échoue

  // Étape 1
  const [taskName, setTaskName] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [deadline, setDeadline] = useState(''); // AAAA-MM-JJ
  // Étape 2 : fichiers choisis (envoyés après la création de la tâche)
  const [files, setFiles] = useState<File[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  // Étape 3
  const [allSkills, setAllSkills] = useState<SkillDto[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [level, setLevel] = useState('INTERMEDIATE');
  const [places, setPlaces] = useState('1');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  // Étape 4 : quiz facultatif
  const [questions, setQuestions] = useState<QQuestion[]>([]);
  const [activeQIndex, setActiveQIndex] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    api<SkillDto[]>('/skills').then(setAllSkills).catch(() => {});
  }, []);

  const stepTitles = {
    1: 'Déchargez vous de vos tâches et confier les à des collaborateurs',
    2: 'Faites parvenir des pièces jointes nécessaires à votre collaborateur',
    3: 'Trouvez le bon collaborateur qu’il vous faut !',
    4: 'Jauger le niveau de vos futurs collaborateurs pour faire le bon choix !',
  };
  const stepsMeta = [
    { num: 1, label: 'Tâches' },
    { num: 2, label: 'Pièces jointes' },
    { num: 3, label: 'Compétences' },
    { num: 4, label: 'Tests' },
  ];

  const toggleSkill = (sid: number) =>
    setSelectedSkills(selectedSkills.includes(sid) ? selectedSkills.filter((s) => s !== sid) : [...selectedSkills, sid]);

  // Contrôles avant de passer à l'étape suivante
  const goNext = (from: 1 | 3) => {
    setError('');
    if (from === 1) {
      if (!taskName.trim() || !taskDesc.trim() || !deadline) return setError('Nom, description et deadline sont obligatoires.');
      setStep(2);
    } else {
      const min = Number(budgetMin);
      const max = Number(budgetMax);
      if (!budgetMin || !budgetMax || max < min) return setError('Budget invalide : le maximum doit dépasser le minimum.');
      if (selectedSkills.length === 0) return setError('Choisissez au moins une compétence.');
      setStep(4);
    }
  };

  // Modifie la question active
  const patchQ = (patch: Partial<QQuestion>) => setQuestions(questions.map((q, i) => (i === activeQIndex ? { ...q, ...patch } : q)));
  const currentQuestion = questions[activeQIndex];

  // Création : tâche -> fichiers -> quiz -> publication
  const finish = async () => {
    setError('');
    // Vérifie le quiz s'il y en a un
    for (const q of questions) {
      if (!q.text.trim() || q.options.length < 2 || q.options.some((o) => !o.text.trim())) {
        return setError('Chaque question doit avoir un énoncé et au moins 2 options remplies.');
      }
    }
    setSaving(true);
    try {
      if (!createdTaskId.current) {
        const t = await api<{ id: number }>(
          `/offers/${offerId}/tasks`,
          json('POST', {
            name: taskName.trim(),
            description: taskDesc.trim(),
            deadline: new Date(`${deadline}T23:59:00`).toISOString(),
            minBudget: Number(budgetMin),
            maxBudget: Number(budgetMax),
            requiredLevel: level,
            placesCount: Number(places) || 1,
            skillIds: selectedSkills,
          }),
        );
        createdTaskId.current = t.id;
      }
      const taskId = createdTaskId.current;

      // Pièces jointes (une requête par fichier)
      for (const f of files) {
        const form = new FormData();
        form.append('file', f);
        await api(`/tasks/${taskId}/files`, { method: 'POST', body: form });
      }
      setFiles([]);

      // Quiz facultatif
      if (questions.length > 0) {
        await api(
          `/tasks/${taskId}/quiz`,
          json('PUT', {
            title: `Quiz - ${taskName.trim()}`.slice(0, 120),
            questions: questions.map((q) => ({
              statement: q.text.trim(),
              duration: q.duration,
              options: q.options.map((o) => ({ title: o.text.trim(), isCorrect: o.correct })),
            })),
          }),
        );
        setQuestions([]);
      }

      // Publication : la tâche devient visible des collaborateurs
      await api(`/tasks/${taskId}/publish`, json('POST'));
      setShowSuccessModal(true);
    } catch (e) {
      setError((e instanceof Error ? e.message : 'Erreur') + ' (la tâche reste en brouillon, vous pouvez réessayer)');
    } finally {
      setSaving(false);
    }
  };

  // Remet le formulaire à zéro pour "Ajouter une tâche"
  const reset = () => {
    createdTaskId.current = null;
    setTaskName(''); setTaskDesc(''); setDeadline(''); setFiles([]); setSelectedSkills([]);
    setBudgetMin(''); setBudgetMax(''); setQuestions([]); setStep(1); setShowSuccessModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-lg leading-snug">{stepTitles[step]}</h1>

        {/* Stepper */}
        <div className="mt-8 mb-10 flex flex-wrap items-center gap-6 border-b border-slate-200 pb-3">
          {stepsMeta.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <span
                key={s.num}
                className={`inline-flex items-center gap-2 text-xs font-bold pb-2 -mb-3.5 border-b-2 ${
                  done || current ? 'text-emerald-600 border-emerald-500' : 'text-slate-400 border-transparent'
                }`}
              >
                <span className={`w-4 h-4 rounded-sm flex items-center justify-center text-[10px] ${done ? 'bg-emerald-500 text-white' : current ? 'bg-emerald-200 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                  {done ? <Check className="w-3 h-3" /> : ''}
                </span>
                <span>{s.label}</span>
              </span>
            );
          })}
        </div>

        <ErrorBox message={error} />

        {/* ÉTAPE 1 */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <Image src="/images/step1-colleagues.jpg" alt="Collaborateurs TaskD" className="w-full h-96 object-cover"
            width={800} height={384}
          />
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Donnez un nom à la tâche</label>
                <input type="text" value={taskName} onChange={(e) => setTaskName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-[#0091EA] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Décrivez un peu plus la tâche à faire</label>
                <textarea rows={5} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Deadline</label>
                <input type="date" value={deadline} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDeadline(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm" />
              </div>
              <button type="button" onClick={() => goNext(1)} className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer">
                Suivant
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[340px]">
              <UploadCloud className="w-10 h-10 text-[#0091EA] mb-3" />
              <p className="text-base font-extrabold text-slate-900">Ajoutez des images et/ou documents</p>
              <p className="text-xs text-slate-500 mt-1">format: jpg, png, pdf, docx, ppt • 10 Mo max</p>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => { setFiles([...files, ...Array.from(e.target.files ?? [])]); e.target.value = ''; }} />
              <button type="button" onClick={() => fileInput.current?.click()} className="mt-6 px-8 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold cursor-pointer">
                Ajouter un fichier
              </button>
            </div>

            <div className="flex flex-col justify-between">
              <div className="space-y-3">
                {files.length === 0 && <p className="text-xs text-slate-400">Aucun fichier (facultatif).</p>}
                {files.map((file, i) => (
                  <div key={i} className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{file.name}</p>
                      <p className="text-[11px] text-slate-400">{(file.size / 1048576).toFixed(1)} Mo</p>
                    </div>
                    <button type="button" onClick={() => setFiles(files.filter((_, k) => k !== i))} aria-label="Supprimer le fichier" className="text-rose-500 hover:bg-rose-50 p-1 rounded-full cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setStep(1)} className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer">Précédent</button>
                <button type="button" onClick={() => setStep(3)} className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer">Suivant</button>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <Image src="/images/step3-woman.jpg" alt="Compétences recherchées" className="w-full h-96 object-cover"
            width={800} height={384}
          />
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Compétences recherchées</label>
                <div className="flex flex-wrap gap-2">
                  {allSkills.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => toggleSkill(sk.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${selectedSkills.includes(sk.id) ? 'bg-[#E6F4FD] text-[#0091EA] ring-1 ring-[#0091EA]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {sk.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">Niveau</label>
                  <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm bg-white">
                    {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">Places</label>
                  <input type="number" min={1} max={100} value={places} onChange={(e) => setPlaces(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Budjet alloué</label>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-3 rounded-lg bg-[#334155] text-white text-xs font-bold">XOF</span>
                  <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
                  <span className="text-xs text-slate-500">à</span>
                  <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button type="button" onClick={() => setStep(2)} className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer">Précédent</button>
                <button type="button" onClick={() => goNext(3)} className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer">Suivant</button>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 4 : quiz facultatif */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="border-r border-slate-100 pr-4 space-y-2">
                {questions.map((q, idx) => (
                  <div key={q.id} className={`flex items-center justify-between px-3 py-2.5 text-xs font-bold border-l-2 ${activeQIndex === idx ? 'border-[#0091EA] text-[#0091EA] bg-[#E6F4FD]/40' : 'border-transparent text-slate-700'}`}>
                    <button type="button" onClick={() => setActiveQIndex(idx)} className="flex-1 text-left cursor-pointer">Question {idx + 1}</button>
                    <button type="button" aria-label="Supprimer la question" onClick={() => { setQuestions(questions.filter((_, k) => k !== idx)); setActiveQIndex(0); }} className="cursor-pointer">
                      <X className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>
                ))}
                {questions.length === 0 && <p className="text-[11px] text-slate-400">Quiz facultatif.</p>}
              </div>

              <div className="md:col-span-3 space-y-5">
                <button
                  type="button"
                  onClick={() => { setQuestions([...questions, newQuestion()]); setActiveQIndex(questions.length); }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Ajouter une Question</span>
                </button>

                {currentQuestion && (
                  <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-4">
                    <div className="flex gap-3">
                      <input type="text" value={currentQuestion.text} onChange={(e) => patchQ({ text: e.target.value })} placeholder="Mettez votre question" className="flex-1 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs" />
                      <input type="number" min={5} max={600} value={currentQuestion.duration} onChange={(e) => patchQ({ duration: Number(e.target.value) })} title="Durée en secondes" className="w-20 px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-xs" />
                      <button
                        type="button"
                        disabled={currentQuestion.options.length >= 6}
                        onClick={() => patchQ({ options: [...currentQuestion.options, { id: uid++, text: '', correct: false }] })}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D547A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Option</span>
                      </button>
                    </div>
                    <p className="text-[11px] font-bold text-slate-700">Cochez la bonne réponse (une seule) • durée en secondes</p>
                    <div className="space-y-3">
                      {currentQuestion.options.map((opt) => (
                        <div key={opt.id} className="flex items-center gap-3">
                          {/* Une seule bonne réponse : cocher l'une décoche les autres */}
                          <button
                            type="button"
                            onClick={() => patchQ({ options: currentQuestion.options.map((o) => ({ ...o, correct: o.id === opt.id })) })}
                            className={`w-6 h-6 rounded-md flex items-center justify-center text-xs transition-colors cursor-pointer ${opt.correct ? 'bg-[#0091EA] text-white' : 'bg-slate-200 text-transparent'}`}
                          >
                            ✓
                          </button>
                          <input type="text" value={opt.text} onChange={(e) => patchQ({ options: currentQuestion.options.map((o) => (o.id === opt.id ? { ...o, text: e.target.value } : o)) })} placeholder="Réponse" className="flex-1 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs" />
                          {currentQuestion.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                const rest = currentQuestion.options.filter((o) => o.id !== opt.id);
                                // Si on retire la bonne réponse, la première restante devient la bonne
                                patchQ({ options: rest.some((o) => o.correct) ? rest : rest.map((o, i) => ({ ...o, correct: i === 0 })) });
                              }}
                              className="w-6 h-6 rounded-full border border-rose-300 text-rose-500 flex items-center justify-center text-xs cursor-pointer"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <button type="button" onClick={() => setStep(3)} className="px-10 py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer">Précédent</button>
                  <button type="button" onClick={finish} disabled={saving} className="px-14 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer disabled:opacity-60">
                    {saving ? 'Création…' : 'Terminer'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <SuccessModal
        open={showSuccessModal}
        icon="medal"
        title="Félicitation"
        description="Vous venez de créer une tâche. Continuer à optimiser votre travail en créant encore plus de tâche"
        actions={[
          { label: 'Ajouter une tâche', variant: 'primary', onClick: reset },
          { label: 'Ajouter une offre', variant: 'secondary', onClick: () => router.push('/offers/create') },
          { label: 'Voir mes offres', variant: 'outline', onClick: () => router.push(`/offers/${offerId}`) },
        ]}
      />
    </div>
  );
}
