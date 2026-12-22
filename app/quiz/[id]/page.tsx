
'use client';

import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ErrorBox, Loading } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import type { QuizDto } from '@/lib/types';

// Ici "id" = identifiant de la TÂCHE qui possède le quiz
export default function QuizAttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [quiz, setQuiz] = useState<QuizDto | null>(null);
  const [error, setError] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15);

  // Réponses données : questionId -> optionId
  const answers = useRef<Record<number, number>>({});
  const submitting = useRef(false);

  // Chargement du quiz
  useEffect(() => {
    let alive = true;

    api<QuizDto>(`/tasks/${id}/quiz`)
      .then((q) => {
        if (!alive) return;
        setQuiz(q);
        setSecondsLeft(q.questions[0]?.duration ?? 15);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  const total = quiz?.questions.length ?? 0;
  const question = quiz?.questions[currentIdx];

  // Envoi des réponses puis page de résultat
  const finish = async () => {
    if (submitting.current) return;

    submitting.current = true;

    try {
      const body = {
        answers: Object.entries(answers.current).map(([q, o]) => ({
          questionId: Number(q),
          optionId: o,
        })),
      };

      const r = await api<{ score: number; correct: number; total: number }>(
        `/tasks/${id}/quiz/submit`,
        json('POST', body)
      );

      router.push(
        `/quiz/${id}/result?score=${r.score}&correct=${r.correct}&total=${r.total}`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
      submitting.current = false;
    }
  };

  // Passage à la question suivante (ou fin)
  const next = (chosen: number | null) => {
    if (!quiz || !question || submitting.current) return;

    if (chosen !== null) {
      answers.current[question.id] = chosen;
    }

    if (currentIdx < total - 1) {
      const n = currentIdx + 1;
      setCurrentIdx(n);
      setSelected(null);
      setSecondsLeft(quiz.questions[n].duration);
    } else {
      finish();
    }
  };

  // Minuteur : à 0, passage automatique à la suite
  useEffect(() => {
    if (!quiz || quiz.alreadyAttempted || submitting.current) return;

    if (secondsLeft <= 0) {
      const timeout = setTimeout(() => {
        next(selected);
      }, 0);

      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, quiz]);

  if (error && !quiz) {
    return (
      <div className="p-8">
        <ErrorBox message={error} />
      </div>
    );
  }

  if (!quiz) return <Loading />;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-8 sm:p-12">
          {/* Un seul essai par candidat */}
          {quiz.alreadyAttempted ? (
            <div className="text-center space-y-4">
              <h1 className="text-xl font-extrabold text-slate-900">
                Vous avez déjà passé ce quiz
              </h1>

              <p className="text-sm text-slate-600">
                Votre score : <strong>{quiz.myScore}%</strong>
              </p>

              <Link
                href="/tasks"
                className="inline-block px-10 py-3 rounded-lg bg-[#0091EA] text-white text-xs font-semibold"
              >
                Retour aux offres
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-normal text-slate-800">
                  Quiz <strong className="font-extrabold">{currentIdx + 1}/{total}</strong>
                </h1>

                {/* Minuteur */}
                <div className="w-10 h-10 rounded-full border-2 border-[#0091EA] flex items-center justify-center text-xs font-extrabold text-slate-800">
                  {secondsLeft}
                </div>
              </div>

              <div className="mt-8 max-w-xl mx-auto">
                <p className="text-sm font-medium text-slate-800 leading-relaxed">
                  {question?.statement}
                </p>

                <div className="mt-6 space-y-3.5">
                  {question?.options.map((option) => {
                    const isSelected = selected === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSelected(option.id)}
                        className="w-full flex items-center gap-3 text-left cursor-pointer group"
                      >
                        <span
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-xs transition-colors shrink-0 ${
                            isSelected
                              ? 'bg-[#0091EA] text-white'
                              : 'bg-slate-100 text-transparent group-hover:bg-slate-200'
                          }`}
                        >
                          ✓
                        </span>

                        <div
                          className={`flex-1 px-4 py-3 rounded-lg border text-xs font-medium transition-colors ${
                            isSelected
                              ? 'border-[#0091EA] bg-[#E6F4FD]/30 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {option.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <ErrorBox message={error} />

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => next(selected)}
                    className="px-14 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {currentIdx === total - 1 ? 'Terminer' : 'Suivant'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
