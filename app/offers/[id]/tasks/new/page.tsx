'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, PlusCircle, UploadCloud, X } from 'lucide-react';
import { PublicNavbar } from '@/components/PublicNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';

const AVAILABLE_SKILLS = [
  'Web Design',
  'Java',
  'Marketing',
  'DevOps',
  'Arduino',
  'IA',
  'Developpement mobile',
];

export default function TaskWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1
  const [taskName, setTaskName] = useState('Conception de site web');
  const [taskDesc, setTaskDesc] = useState(
    'Intégration des pages principales, optimisation de l’expérience utilisateur et mise en place des composants responsives.'
  );
  const [deadline, setDeadline] = useState('15 Janvier 2023');

  // Step 2
  const [filesList, setFilesList] = useState([
    { id: 'f-1', name: 'Container de conenu.jpg', size: '30 mo', thumb: '/images/att-1.jpg' },
    { id: 'f-2', name: 'Container de conenu.jpg', size: '30 mo', thumb: '/images/att-2.jpg' },
    { id: 'f-3', name: 'Container de conenu.jpg', size: '30 mo', thumb: '/images/att-3.jpg' },
  ]);

  // Step 3
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Web Design', 'UX/UI Design']);
  const [level, setLevel] = useState('Expert');
  const [budgetMin, setBudgetMin] = useState('30000');
  const [budgetMax, setBudgetMax] = useState('60000');

  // Step 4 : Quiz builder
  const [questions, setQuestions] = useState([
    {
      id: 'q1',
      text: '',
      options: [
        { id: 'o1', text: 'Reponse 1', correct: false },
        { id: 'o2', text: 'Reponse 2', correct: true },
        { id: 'o3', text: 'Reponse 3', correct: false },
        { id: 'o4', text: 'Reponse 4', correct: true },
      ],
    },
    { id: 'q2', text: '', options: [{ id: 'o21', text: 'Reponse 1', correct: true }] },
    { id: 'q3', text: '', options: [{ id: 'o31', text: 'Reponse 1', correct: true }] },
  ]);
  const [activeQIndex, setActiveQIndex] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const stepTitles: Record<1 | 2 | 3 | 4, string> = {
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

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const currentQuestion = questions[activeQIndex] ?? questions[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-lg leading-snug">
          {stepTitles[step]}
        </h1>

        {/* Stepper horizontal */}
        <div className="mt-8 mb-10 flex flex-wrap items-center gap-6 border-b border-slate-200 pb-3">
          {stepsMeta.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                className={`inline-flex items-center gap-2 text-xs font-bold pb-2 -mb-3.5 border-b-2 transition-colors cursor-pointer ${
                  done || current
                    ? 'text-emerald-600 border-emerald-500'
                    : 'text-slate-400 border-transparent'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center text-[10px] ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : current
                      ? 'bg-emerald-200 text-emerald-700'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : ''}
                </span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* ÉTAPE 1 : TÂCHES (l.jpeg) */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <img
                src="/images/step1-colleagues.jpg"
                alt="Collaborateurs TaskD"
                className="w-full h-96 object-cover"
              />
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Donnez un nom à la tâche
                </label>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-[#0091EA] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Décrivez un peu plus la tâche à faire
                </label>
                <textarea
                  rows={5}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Deadline
                </label>
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Suivant
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : PIÈCES JOINTES (k.jpeg) */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[340px]">
              <UploadCloud className="w-10 h-10 text-[#0091EA] mb-3" />
              <p className="text-base font-extrabold text-slate-900">
                Glisser déposer les images et/ou documents
              </p>
              <p className="text-xs text-slate-500 mt-1">
                format: jpg, png, pdf, docx, ppt
              </p>
              <span className="text-xs font-semibold text-slate-400 my-4">OU</span>
              <button
                type="button"
                onClick={() =>
                  setFilesList([
                    ...filesList,
                    {
                      id: `f-${Date.now()}`,
                      name: 'Specification_technique.pdf',
                      size: '14 mo',
                      thumb: '/images/att-1.jpg',
                    },
                  ])
                }
                className="px-8 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold cursor-pointer"
              >
                Ajouter un fichier
              </button>
            </div>

            <div className="flex flex-col justify-between">
              <div className="space-y-3">
                {filesList.map((file) => (
                  <div
                    key={file.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center gap-3 relative"
                  >
                    <img
                      src={file.thumb}
                      alt={file.name}
                      className="w-14 h-14 rounded-lg object-cover bg-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{file.name}</p>
                      <p className="text-[11px] text-slate-400">{file.size}</p>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                        <div className="h-full bg-[#0091EA] w-4/5 rounded-full" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFilesList(filesList.filter((f) => f.id !== file.id))}
                      aria-label="Supprimer le fichier"
                      className="text-rose-500 hover:bg-rose-50 p-1 rounded-full cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : COMPÉTENCES & BUDGET (j.jpeg) */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <img
                src="/images/step3-woman.jpg"
                alt="Compétences recherchées"
                className="w-full h-96 object-cover"
              />
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Compétences recherchées
                </label>
                <div className="p-2.5 rounded-lg border border-[#0091EA] flex flex-wrap gap-2 min-h-[44px]">
                  {selectedSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      {sk}
                      <button
                        type="button"
                        onClick={() => toggleSkill(sk)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {AVAILABLE_SKILLS.map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleSkill(sk)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedSkills.includes(sk)
                          ? 'bg-[#E6F4FD] text-[#0091EA]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {sk}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Niveau</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm bg-white"
                >
                  <option>Débutant</option>
                  <option>Intermédiaire</option>
                  <option>Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Budjet alloué
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-3 rounded-lg bg-[#334155] text-white text-xs font-bold">
                    XOF
                  </span>
                  <input
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                  />
                  <span className="text-xs text-slate-500">à</span>
                  <input
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500">Plage du budget</span>
                <span className="font-extrabold text-slate-900">
                  XOF {budgetMin || 15000} - {budgetMax || 25000}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 4 : CONSTRUCTEUR DE QUIZ (i.jpeg) */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Liste latérale des questions */}
              <div className="border-r border-slate-100 pr-4 space-y-2">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQIndex(idx)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold border-l-2 transition-colors cursor-pointer ${
                      activeQIndex === idx
                        ? 'border-[#0091EA] text-[#0091EA] bg-[#E6F4FD]/40'
                        : 'border-transparent text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Question {idx + 1}</span>
                    {activeQIndex === idx && <X className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                ))}
              </div>

              {/* Éditeur de la question active */}
              <div className="md:col-span-3 space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = questions.length + 1;
                    setQuestions([
                      ...questions,
                      {
                        id: `q-${Date.now()}`,
                        text: '',
                        options: [
                          { id: `o-${Date.now()}-1`, text: 'Reponse 1', correct: true },
                          { id: `o-${Date.now()}-2`, text: 'Reponse 2', correct: false },
                        ],
                      },
                    ]);
                    setActiveQIndex(nextNum - 1);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-xs font-semibold hover:bg-[#E6F4FD] cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Ajouter une Question</span>
                </button>

                <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-4">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={currentQuestion.text}
                      onChange={(e) => {
                        const updated = [...questions];
                        updated[activeQIndex].text = e.target.value;
                        setQuestions(updated);
                      }}
                      placeholder="Mettez votre question"
                      className="flex-1 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...questions];
                        updated[activeQIndex].options.push({
                          id: `opt-${Date.now()}`,
                          text: `Reponse ${updated[activeQIndex].options.length + 1}`,
                          correct: false,
                        });
                        setQuestions(updated);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D547A] text-white text-xs font-semibold cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Option</span>
                    </button>
                  </div>

                  <p className="text-[11px] font-bold text-slate-700">Correct</p>

                  <div className="space-y-3">
                    {currentQuestion.options.map((opt, optIdx) => (
                      <div key={opt.id} className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...questions];
                            updated[activeQIndex].options[optIdx].correct = !opt.correct;
                            setQuestions(updated);
                          }}
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-xs transition-colors cursor-pointer ${
                            opt.correct
                              ? 'bg-[#0091EA] text-white'
                              : 'bg-slate-200 text-transparent'
                          }`}
                        >
                          ✓
                        </button>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => {
                            const updated = [...questions];
                            updated[activeQIndex].options[optIdx].text = e.target.value;
                            setQuestions(updated);
                          }}
                          className="flex-1 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...questions];
                            updated[activeQIndex].options = updated[activeQIndex].options.filter(
                              (_, i) => i !== optIdx
                            );
                            setQuestions(updated);
                          }}
                          className="w-6 h-6 rounded-full border border-rose-300 text-rose-500 flex items-center justify-center text-xs cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSuccessModal(true)}
                  className="px-14 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer"
                >
                  Terminer
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* Modale Félicitation (h.jpeg) */}
      <SuccessModal
        open={showSuccessModal}
        icon="medal"
        title="Félicitation"
        description="Vous venez de créer une tâche. Continuer à optimiser votre travail en créant encore plus de tâche"
        actions={[
          {
            label: 'Ajouter une tâche',
            variant: 'primary',
            onClick: () => {
              setShowSuccessModal(false);
              setStep(1);
            },
          },
          {
            label: 'Ajouter une offre',
            variant: 'secondary',
            onClick: () => router.push('/offers/create'),
          },
          {
            label: 'Plus tard',
            variant: 'outline',
            onClick: () => router.push('/offers'),
          },
        ]}
      />
    </div>
  );
}
