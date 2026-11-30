'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Upload } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { MOCK_TRACKING } from '@/lib/mock-data';

export default function TaskTrackingPage() {
  const [items, setItems] = useState(MOCK_TRACKING);

  const handleValidate = (id: string) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, status: 'Terminée', progress: 100 } : item
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Suivi de tâches
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Suivez l&apos;avancement des livrables, validez les étapes et déclenchez le paiement sécurisé.
        </p>

        <div className="mt-8 space-y-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-base font-extrabold text-slate-900">{item.taskTitle}</h2>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.status === 'Terminée'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.status === 'En attente de validation'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-[#E6F4FD] text-[#0091EA]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Offre : <strong className="text-slate-700">{item.offerTitle}</strong> • Interlocuteur :{' '}
                  <strong className="text-slate-700">{item.counterpartName}</strong>
                </p>

                <div className="max-w-md pt-1">
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Progression</span>
                    <span className="font-bold text-slate-800">{item.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0091EA] rounded-full transition-all"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                <div className="text-left sm:text-right mr-2">
                  <p className="text-xs font-extrabold text-slate-900">XOF {item.budget}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.deadline}
                  </p>
                </div>

                {item.status !== 'Terminée' ? (
                  <button
                    type="button"
                    onClick={() => handleValidate(item.id)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Valider le livrable</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>Livrable validé</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
