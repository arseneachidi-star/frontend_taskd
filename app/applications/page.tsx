
'use client';

import { useEffect, useState } from 'react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { APPLICATION_STATUS, fmtAmount, fmtDate } from '@/lib/format';
import type { MyApplication, Paginated } from '@/lib/types';

export default function MyApplicationsPage() {
  const [items, setItems] = useState<MyApplication[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  // Charger les candidatures lorsque la page ou refresh change.
  useEffect(() => {
    let alive = true;

    api<Paginated<MyApplication>>(`/applications/me?page=${page}`)
      .then((r) => {
        if (!alive) return;

        setItems((prev) =>
          page === 1 ? r.data : [...prev, ...r.data]
        );
        setTotalPages(r.meta.totalPages);
      })
      .catch((e) => {
        if (alive) {
          setError(e instanceof Error ? e.message : 'Erreur');
        }
      })
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [page, refresh]);

  // Charger la page suivante.
  const loadMore = () => {
    setError('');
    setLoading(true);
    setPage((p) => p + 1);
  };

  // Retirer / confirmer / décliner une candidature.
  const act = async (
    taskId: number,
    action: 'withdraw' | 'confirm' | 'decline'
  ) => {
    setError('');

    try {
      await api(`/applications/${taskId}/${action}`, json('POST'));

      setLoading(true);

      if (page === 1) {
        setRefresh((prev) => prev + 1);
      } else {
        setPage(1);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Mes candidatures
        </h1>

        <ErrorBox message={error} />

        <div className="mt-8 space-y-4">
          {items.map((a) => {
            // Retenu mais pas encore confirmé : le collaborateur doit répondre (48 h).
            const toConfirm =
              a.status === 'ACCEPTED' && !a.employeeResponseDate;

            return (
              <div
                key={a.taskId}
                className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-1">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    {a.task.name}
                  </h2>

                  <p className="text-xs text-slate-500">
                    Offre : {a.task.offer.name} • Délégueur :{' '}
                    {a.task.offer.delegator.user.firstName}{' '}
                    {a.task.offer.delegator.user.lastName}
                  </p>

                  <p className="text-[11px] text-slate-400">
                    Postulé le {fmtDate(a.applicationDate)} • Deadline{' '}
                    {fmtDate(a.task.deadline)}
                  </p>

                  {a.agreedAmount != null && (
                    <p className="text-xs font-bold text-slate-800">
                      Montant convenu : XOF {fmtAmount(a.agreedAmount)}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-[#E6F4FD] text-[#0091EA] text-[11px] font-semibold">
                    {toConfirm
                      ? 'À confirmer'
                      : a.status === 'ACCEPTED'
                        ? 'Confirmée'
                        : APPLICATION_STATUS[a.status] ?? a.status}
                  </span>

                  <div className="flex gap-2">
                    {toConfirm && (
                      <>
                        <button
                          type="button"
                          onClick={() => act(a.taskId, 'confirm')}
                          className="px-5 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accepter
                        </button>

                        <button
                          type="button"
                          onClick={() => act(a.taskId, 'decline')}
                          className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold cursor-pointer"
                        >
                          Décliner
                        </button>
                      </>
                    )}

                    {a.status === 'SENT' && (
                      <button
                        type="button"
                        onClick={() => act(a.taskId, 'withdraw')}
                        className="px-5 py-2 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold cursor-pointer"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {loading && <Loading />}

        {!loading && items.length === 0 && (
          <Empty text="Vous n'avez pas encore postulé." />
        )}

        {!loading && page < totalPages && (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={loadMore}
              className="text-xs font-bold text-slate-800 underline hover:text-[#0091EA] cursor-pointer"
            >
              Voir plus ...
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
