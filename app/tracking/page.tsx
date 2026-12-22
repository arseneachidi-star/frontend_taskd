
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Download, Paperclip, Play, Send, Star, Trash2 } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api, downloadFile, json } from '@/lib/api';
import { fmtAmount, fmtDate, TASK_STATUS } from '@/lib/format';
import type { FileDto, Paginated, TrackingItem } from '@/lib/types';

// Couleur du badge selon le statut
const badge = (s: string) =>
  ['VALIDATED', 'CLOSED'].includes(s)
    ? 'bg-emerald-50 text-emerald-700'
    : s === 'DELIVERED'
    ? 'bg-amber-50 text-amber-700'
    : s === 'DISPUTED'
    ? 'bg-rose-50 text-rose-700'
    : 'bg-[#E6F4FD] text-[#0091EA]';

export default function TaskTrackingPage() {
  const [items, setItems] = useState<TrackingItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [openFiles, setOpenFiles] = useState<number | null>(null);
  const [files, setFiles] = useState<FileDto[]>([]);
  const [rating, setRating] = useState<Record<number, { rating: number; comment: string }>>({});
  const [reviewed, setReviewed] = useState<number[]>([]);

  // Chargement des tâches suivies
  useEffect(() => {
    let active = true;

    api<Paginated<TrackingItem>>(`/tracking/mine?page=${page}`)
      .then((r) => {
        if (!active) return;

        setItems((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
        setTotalPages(r.meta.totalPages);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  // Après une action, on recharge depuis la première page
  const reload = () => {
    setError('');
    setLoading(true);

    if (page === 1) {
      setRefreshKey((key) => key + 1);
    } else {
      setPage(1);
    }
  };

  // Action générique sur une tâche (start, deliver, validate, close, dispute...)
  const act = async (
    taskId: number,
    path: string,
    body: unknown = {},
    method: 'POST' | 'PATCH' = 'POST'
  ) => {
    setBusy(taskId);
    setError('');

    try {
      await api(`/tasks/${taskId}/${path}`, json(method, body));
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setBusy(null);
    }
  };

  const dispute = (taskId: number) => {
    const reason = window.prompt('Motif du litige :');
    if (reason?.trim()) act(taskId, 'dispute', { reason: reason.trim() });
  };

  // Fichiers d'une tâche
  const toggleFiles = async (taskId: number) => {
    if (openFiles === taskId) {
      setOpenFiles(null);
      return;
    }

    setOpenFiles(taskId);
    setFiles(await api<FileDto[]>(`/tasks/${taskId}/files`).catch(() => []));
  };

  const upload = async (taskId: number, file: File | undefined) => {
    if (!file) return;

    const form = new FormData();
    form.append('file', file);

    try {
      await api(`/tasks/${taskId}/files`, { method: 'POST', body: form });
      setFiles(await api<FileDto[]>(`/tasks/${taskId}/files`));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  const removeFile = async (taskId: number, fileId: number) => {
    try {
      await api(`/files/${fileId}`, { method: 'DELETE' });
      setFiles(await api<FileDto[]>(`/tasks/${taskId}/files`));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  // Avis sur l'interlocuteur
  const sendReview = async (taskId: number) => {
    const r = rating[taskId] ?? { rating: 5, comment: '' };

    try {
      await api(
        `/tasks/${taskId}/reviews`,
        json('POST', {
          rating: r.rating,
          ...(r.comment ? { comment: r.comment } : {}),
        })
      );

      setReviewed((l) => [...l, taskId]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Suivi de tâches</h1>
        <p className="text-sm text-slate-500 mt-1">
          Suivez l&apos;avancement des livrables, validez les étapes et déclenchez le paiement sécurisé.
        </p>

        <ErrorBox message={error} />

        <div className="mt-8 space-y-5">
          {items.map((item) => {
            const isDelegator = item.myRole === 'DELEGATOR';
            const r = rating[item.id] ?? { rating: 5, comment: '' };

            return (
              <div key={item.id} className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-base font-extrabold text-slate-900">{item.taskTitle}</h2>
                      <span className={`px-3 py-0.5 rounded-full text-[11px] font-semibold ${badge(item.status)}`}>
                        {TASK_STATUS[item.status] ?? item.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Offre : <strong className="text-slate-700">{item.offerTitle}</strong> • {isDelegator ? 'Collaborateur' : 'Délégueur'} :{' '}
                      <strong className="text-slate-700">{item.counterpartName}</strong>
                      {item.counterpartIds[0] && (
                        <Link href={`/messages?to=${item.counterpartIds[0]}`} className="ml-2 text-[#0091EA] font-semibold hover:underline">
                          Message
                        </Link>
                      )}
                    </p>

                    {item.disputeReason && <p className="text-xs text-rose-600">Litige : {item.disputeReason}</p>}

                    <div className="max-w-md pt-1">
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>Progression</span>
                        <span className="font-bold text-slate-800">{item.progress}%</span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-[#0091EA] rounded-full transition-all" style={{ width: `${item.progress}%` }} />
                      </div>

                      {/* Le collaborateur règle la progression pendant le travail */}
                      {!isDelegator && item.status === 'IN_PROGRESS' && (
                        <input
                          type="range"
                          min={0}
                          max={99}
                          step={5}
                          defaultValue={item.progress}
                          onMouseUp={(e) => act(item.id, 'progress', { progress: Number((e.target as HTMLInputElement).value) }, 'PATCH')}
                          onTouchEnd={(e) => act(item.id, 'progress', { progress: Number((e.target as HTMLInputElement).value) }, 'PATCH')}
                          className="w-full mt-2"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs font-extrabold text-slate-900">XOF {fmtAmount(item.budget)}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {fmtDate(item.deadline)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 md:justify-end">
                      {/* Collaborateur */}
                      {!isDelegator && item.status === 'ASSIGNED' && (
                        <button type="button" disabled={busy === item.id} onClick={() => act(item.id, 'start')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                          <Play className="w-4 h-4" /> Démarrer
                        </button>
                      )}

                      {!isDelegator && item.status === 'IN_PROGRESS' && (
                        <button type="button" disabled={busy === item.id} onClick={() => act(item.id, 'deliver')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                          <Send className="w-4 h-4" /> Livrer
                        </button>
                      )}

                      {/* Délégueur */}
                      {isDelegator && item.status === 'DELIVERED' && (
                        <button type="button" disabled={busy === item.id} onClick={() => act(item.id, 'validate')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                          <CheckCircle2 className="w-4 h-4" /> Valider le livrable
                        </button>
                      )}

                      {isDelegator && item.status === 'VALIDATED' && (
                        <button type="button" disabled={busy === item.id} onClick={() => act(item.id, 'close')} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                          Clôturer
                        </button>
                      )}

                      {/* Litige : possible pendant le travail et après livraison */}
                      {['IN_PROGRESS', 'DELIVERED'].includes(item.status) && (
                        <button type="button" onClick={() => dispute(item.id)} className="px-4 py-2 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold cursor-pointer">
                          Ouvrir un litige
                        </button>
                      )}

                      <button type="button" onClick={() => toggleFiles(item.id)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer">
                        <Paperclip className="w-4 h-4" /> Fichiers
                      </button>
                    </div>
                  </div>
                </div>

                {/* Fichiers de la tâche */}
                {openFiles === item.id && (
                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    {files.length === 0 && <p className="text-xs text-slate-400">Aucun fichier.</p>}

                    {files.map((f) => (
                      <div key={f.id} className="flex items-center justify-between text-xs max-w-md">
                        <span className="font-bold text-slate-700">{f.name}</span>

                        <span className="flex gap-3">
                          <button type="button" aria-label="Télécharger" onClick={() => downloadFile(f.id, f.name).catch((e) => setError(e.message))} className="text-slate-400 hover:text-[#0091EA] cursor-pointer">
                            <Download className="w-4 h-4" />
                          </button>

                          <button type="button" aria-label="Supprimer" onClick={() => removeFile(item.id, f.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </span>
                      </div>
                    ))}

                    <input type="file" onChange={(e) => upload(item.id, e.target.files?.[0])} className="text-xs" />
                  </div>
                )}

                {/* Avis après validation */}
                {['VALIDATED', 'CLOSED'].includes(item.status) && !reviewed.includes(item.id) && (
                  <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-slate-700">Laisser un avis :</span>

                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating({ ...rating, [item.id]: { ...r, rating: n } })} className="cursor-pointer" aria-label={`${n} étoiles`}>
                        <Star className={`w-4 h-4 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}

                    <input
                      value={r.comment}
                      onChange={(e) => setRating({ ...rating, [item.id]: { ...r, comment: e.target.value } })}
                      placeholder="Commentaire (facultatif)"
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />

                    <button type="button" onClick={() => sendReview(item.id)} className="px-4 py-2 rounded-lg bg-[#0091EA] text-white text-xs font-semibold cursor-pointer">
                      Envoyer
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {loading && <Loading />}
        {!loading && items.length === 0 && <Empty text="Aucune tâche en cours de suivi." />}

        {!loading && page < totalPages && (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setPage((p) => p + 1);
              }}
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
