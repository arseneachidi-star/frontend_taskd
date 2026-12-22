
'use client';

import { useEffect, useState } from 'react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api } from '@/lib/api';
import { fmtAmount, fmtDate, PAYMENT_STATUS } from '@/lib/format';
import type { Paginated, PaymentRow } from '@/lib/types';

export default function HistoryPage() {
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Charger les transactions de la page demandée.
  useEffect(() => {
    let alive = true;

    api<Paginated<PaymentRow>>(`/payments/mine?page=${page}`)
      .then((r) => {
        if (!alive) return;

        setRows((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
        setTotalPages(r.meta.totalPages);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [page]);

  // Charger la page suivante et afficher l'état de chargement.
  const loadMore = () => {
    setLoading(true);
    setError('');
    setPage((p) => p + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Historiques & Paiements</h1>
        <p className="text-sm text-slate-500 mt-1">
          Consultez l&apos;historique de vos transactions en XOF et le statut des paiements séquestrés.
        </p>

        <ErrorBox message={error} />

        <div className="mt-8 bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-4 px-6">Référence</th>
                  <th className="py-4 px-6">Prestation</th>
                  <th className="py-4 px-6">Interlocuteur</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Montant</th>
                  <th className="py-4 px-6">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {rows.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-bold text-slate-800">{pay.reference}</td>
                    <td className="py-4 px-6 text-slate-700">{pay.label}</td>
                    <td className="py-4 px-6 text-slate-600">{pay.counterpart}</td>
                    <td className="py-4 px-6 text-slate-500">{fmtDate(pay.date)}</td>
                    <td className="py-4 px-6 font-extrabold text-slate-900">
                      {pay.direction === 'IN' ? '+' : '-'} {pay.currency} {fmtAmount(pay.amount)}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-semibold ${pay.status === 'PAID' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {PAYMENT_STATUS[pay.status] ?? pay.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loading && <Loading />}
          {!loading && rows.length === 0 && <Empty text="Aucune transaction pour le moment." />}
        </div>

        {!loading && page < totalPages && (
          <div className="text-center mt-8">
            <button type="button" onClick={loadMore} className="text-xs font-bold text-slate-800 underline hover:text-[#0091EA] cursor-pointer">
              Voir plus ...
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
