'use client';

import Image from 'next/image';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, Wallet, Layers, MoreHorizontal } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api } from '@/lib/api';
import { fmtAmount, fmtDate, OFFER_STATUS, thumbFor } from '@/lib/format';
import type { MyOffer, Paginated } from '@/lib/types';

export default function MyOffersPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [offers, setOffers] = useState<MyOffer[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Délai de 400 ms après la dernière frappe
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(t);
  }, [search]);

  // Chargement des offres du délégueur connecté
  useEffect(() => {
    let alive = true;

    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set('q', query);

    api<Paginated<MyOffer>>(`/offers?${params}`)
      .then((r) => {
        if (!alive) return;

        setOffers((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
        setTotalPages(r.meta.totalPages);
        setError('');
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
  }, [query, page]);

  // Gestion de la recherche
  const handleSearch = (value: string) => {
    setSearch(value);
    setLoading(true);
    setError('');
  };

  // Chargement de la page suivante
  const handleLoadMore = () => {
    setLoading(true);
    setPage((currentPage) => currentPage + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-md leading-snug">
            Ajoutez encore plus d&apos;offres et optimisez vos projets
          </h1>

          <Link
            href="/offers/create"
            className="px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors text-center shrink-0"
          >
            Poster une offre
          </Link>
        </div>

        <div className="mt-7 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Recherche votre offre"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0091EA]"
          />
        </div>

        <ErrorBox message={error} />

        <div className="mt-8 space-y-5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row justify-between gap-6 hover:border-[#0091EA]/40 transition-colors"
            >
              <div className="flex items-start gap-4 flex-1">
                <Image
                  src={thumbFor(offer.id)}
                  alt={offer.name}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            width={64} height={64}
          />

                <div className="space-y-2.5">
                  <Link
                    href={`/offers/${offer.id}`}
                    className="text-base font-extrabold text-slate-900 hover:text-[#0091EA]"
                  >
                    {offer.name}
                  </Link>

                  <span className="ml-3 px-2.5 py-0.5 rounded-full bg-[#E6F4FD] text-[10px] font-semibold text-[#0091EA]">
                    {OFFER_STATUS[offer.status] ?? offer.status}
                  </span>

                  <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                    {offer.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {offer.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex md:flex-col justify-between items-end shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                    <Wallet className="w-4 h-4 text-slate-500" />

                    <span>
                      {offer.currency} {fmtAmount(offer.minBudget)} - {fmtAmount(offer.maxBudget)}
                    </span>
                  </div>

                  <Link
                    href={`/offers/${offer.id}`}
                    aria-label="Voir le détail de l'offre"
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-[#0091EA] hover:text-[#0091EA]"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Link>
                </div>

                <div className="space-y-1.5 text-left md:text-right mt-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Deadline de tâche</span>
                  </div>

                  <p className="text-xs font-bold text-slate-800">
                    {fmtDate(offer.deadline)}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 pt-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      tâches disponibles: {String(offer.availableTasksCount).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loading && <Loading />}

        {!loading && !error && offers.length === 0 && (
          <Empty text="Vous n'avez pas encore d'offre. Cliquez sur « Poster une offre »." />
        )}

        {!loading && page < totalPages && (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={handleLoadMore}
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
