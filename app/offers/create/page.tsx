'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicNavbar } from '@/components/PublicNavbar';
import { Footer } from '@/components/Footer';

export default function CreateOfferPage() {
  const router = useRouter();
  const [title, setTitle] = useState('Conception de site Web');
  const [currency, setCurrency] = useState<'XOF' | 'EUR'>('XOF');
  const [budgetMin, setBudgetMin] = useState('30000');
  const [budgetMax, setBudgetMax] = useState('60000');

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/offers/offer-1/tasks/new');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-lg mx-auto mb-12">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Associez une ou plusieurs tâches
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Définissez le cadre global de votre offre et le budget prévisionnel avant d&apos;ajouter chaque tâche.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <form onSubmit={handleContinue} className="space-y-6 max-w-md">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Nom de l&apos;offre
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white border border-[#0091EA] text-sm text-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Budjet général
              </label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as 'XOF' | 'EUR')}
                    className="px-3.5 py-3 rounded-lg bg-[#334155] text-white text-xs font-bold"
                  >
                    <option value="XOF">XOF</option>
                    <option value="EUR">EUR</option>
                  </select>
                  <input
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="Budget minimum"
                    className="flex-1 px-4 py-3 rounded-lg bg-white border border-slate-200 text-sm"
                  />
                </div>
                <div className="pl-20">
                  <input
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="Budget maximum"
                    className="w-full px-4 py-3 rounded-lg bg-white border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Ajouter une tâche
              </button>
            </div>
          </form>

          <div className="flex justify-center">
            <img
              src="/images/3d-desk-offer.png"
              alt="Illustration création d'offre"
              className="w-full max-w-md h-auto object-contain"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
