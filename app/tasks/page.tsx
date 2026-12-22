'use client';

import Image from 'next/image';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Wallet, Calendar, User } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { Empty, ErrorBox, Loading } from '@/components/StateMessage';
import { api } from '@/lib/api';
import { fmtAmount, fmtDate, thumbFor } from '@/lib/format';
import type { MarketOffer, Paginated, SkillDto } from '@/lib/types';

export default function BrowseTasksPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [skills, setSkills] = useState<SkillDto[]>([]);
  const [skillId, setSkillId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [offers, setOffers] = useState<MarketOffer[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Liste des compétences
  useEffect(() => {
    let alive = true;

    api<SkillDto[]>('/skills')
      .then((data) => {
        if (alive) setSkills(data);
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  // Recherche : attendre 400 ms après la dernière frappe
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
      setLoading(true);
      setError('');
    }, 400);

    return () => clearTimeout(t);
  }, [search]);

  // Chargement des offres quand le filtre ou la page change
  useEffect(() => {
    let alive = true;

    const params = new URLSearchParams({ page: String(page) });

    if (query) params.set('q', query);
    if (skillId) params.set('skillId', String(skillId));

    api<Paginated<MarketOffer>>(`/marketplace/offers?${params}`)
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
  }, [query, skillId, page]);

  // Sélection d'une compétence
  const pickSkill = (id: number | null) => {
    setSkillId(id);
    setPage(1);
    setLoading(true);
    setError('');
  };

  // Chargement de la page suivante
  const loadMore = () => {
    setLoading(true);
    setError('');
    setPage((p) => p + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-md leading-snug">
          Faites vous remarquer dès le premier instant et prenez le devant
        </h1>

        {/* Recherche */}
        <div className="mt-6 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Recherche votre offre"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs"
          />
        </div>

        {/* Filtres compétences */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[{ id: null, name: 'Tout' }, ...skills].map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => pickSkill(s.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                skillId === s.id
                  ? 'bg-slate-200 text-slate-900'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <ErrorBox message={error} />

        {/* Cartes d'offres */}
        <div className="mt-8 space-y-5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row justify-between gap-6"
            >
              <div className="flex items-start gap-4 flex-1">
                <Image
                  src={thumbFor(offer.id)}
                  alt={offer.name}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            width={64} height={64}
          />

                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    {offer.name}
                  </h2>

                  <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                    {offer.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {offer.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      href={`/tasks/${offer.id}`}
                      className="px-8 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold transition-colors"
                    >
                      Voir plus
                    </Link>

                    <Link
                      href={`/tasks/${offer.id}`}
                      className="px-9 py-2 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors"
                    >
                      Postuler
                    </Link>
                  </div>
                </div>
              </div>

              <div className="shrink-0 space-y-3 text-left md:text-right border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="flex items-center md:justify-end gap-1.5 text-xs font-extrabold text-slate-900">
                  <Wallet className="w-4 h-4 text-slate-500" />
                  <span>
                    {offer.currency} {fmtAmount(offer.minBudget)} - {fmtAmount(offer.maxBudget)}
                  </span>
                </div>

                <div>
                  <p className="flex items-center md:justify-end gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Deadline de tâche</span>
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {fmtDate(offer.deadline)}
                  </p>
                </div>

                <div>
                  <p className="flex items-center md:justify-end gap-1 text-[11px] text-slate-400">
                    <User className="w-3.5 h-3.5" />
                    <span>Délégueur de tâche</span>
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {offer.delegatorName}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loading && <Loading />}

        {!loading && !error && offers.length === 0 && (
          <Empty text="Aucune offre ne correspond à votre recherche." />
        )}

        {/* Pagination */}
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
