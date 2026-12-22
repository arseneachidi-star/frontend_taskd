
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { NotificationDto, Paginated } from '@/lib/types';

// Le back donne des liens génériques : on les adapte aux pages du front.
function hrefFor(link: string | null): string {
  if (!link) return '/notifications';
  if (link === '/payments') return '/history';
  if (link.startsWith('/tasks/')) return '/offers';
  return link;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Charger les notifications lorsque la page change.
  useEffect(() => {
    let alive = true;

    api<Paginated<NotificationDto>>(`/notifications?page=${page}`)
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
  }, [page]);

  // Charger la page suivante.
  const loadMore = () => {
    setError('');
    setLoading(true);
    setPage((p) => p + 1);
  };

  // Marquer une notification comme lue au clic.
  const markRead = (id: number) =>
    api(`/notifications/${id}/read`, json('POST')).catch(() => {});

  // Marquer toutes les notifications comme lues.
  const markAll = async () => {
    await api('/notifications/read-all', json('POST')).catch(() => {});
    setItems((current) =>
      current.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Notifications
          </h1>

          <button
            type="button"
            onClick={markAll}
            className="text-xs font-semibold text-[#0091EA] hover:underline cursor-pointer"
          >
            Tout marquer comme lu
          </button>
        </div>

        <ErrorBox message={error} />

        <div className="space-y-4">
          {items.map((n) => (
            <Link
              key={n.id}
              href={hrefFor(n.link)}
              onClick={() => markRead(n.id)}
              className={`block rounded-2xl p-5 shadow-xs border transition-colors hover:border-[#0091EA]/40 ${
                n.isRead
                  ? 'bg-white border-slate-100'
                  : 'bg-[#F2FAFF] border-[#0091EA]/30'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {n.message}
                    </p>

                    <span className="text-[11px] text-slate-400 shrink-0">
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {loading && <Loading />}

        {!loading && items.length === 0 && (
          <Empty text="Aucune notification." />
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
