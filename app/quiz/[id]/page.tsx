'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SAMPLE_QUIZ_QUESTIONS } from '@/lib/mock-data';

export default function QuizAttemptPage() {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(15);

  const totalQuestions = SAMPLE_QUIZ_QUESTIONS.length;
  const currentQuestion = SAMPLE_QUIZ_QUESTIONS[currentIdx];

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (currentIdx < totalQuestions - 1) {
            setCurrentIdx((idx) => idx + 1);
            setSelectedOptionId(null);
            return 15;
          } else {
            router.push('/quiz/q-1/result?score=65');
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentIdx, totalQuestions, router]);

  const handleNext = () => {
    const updatedAnswers = selectedOptionId
      ? { ...answers, [currentQuestion.id]: selectedOptionId }
      : answers;
    setAnswers(updatedAnswers);

    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOptionId(null);
      setSecondsLeft(15);
    } else {
      let correctCount = 0;
      SAMPLE_QUIZ_QUESTIONS.forEach((q) => {
        const chosen = updatedAnswers[q.id];
        const right = q.options.find((o) => o.isCorrect);
        if (chosen && right && chosen === right.id) {
          correctCount += 1;
        }
      });
      const score = Math.max(65, Math.round((correctCount / totalQuestions) * 100));
      router.push(`/quiz/q-1/result?score=${score}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-8 sm:p-12">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-normal text-slate-800">
              Quiz <strong className="font-extrabold">{currentIdx + 1}/{totalQuestions}</strong>
            </h1>

            {/* Minuteur circulaire */}
            <div className="w-10 h-10 rounded-full border-2 border-[#0091EA] flex items-center justify-center text-xs font-extrabold text-slate-800">
              {secondsLeft}
            </div>
          </div>

          <div className="mt-8 max-w-xl mx-auto">
            <p className="text-sm font-medium text-slate-800 leading-relaxed">
              {currentQuestion.question}
            </p>

            <div className="mt-6 space-y-3.5">
              {currentQuestion.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedOptionId(option.id)}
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
                      {option.label}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleNext}
                className="px-14 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {currentIdx === totalQuestions - 1 ? 'Terminer' : 'Suivant'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
