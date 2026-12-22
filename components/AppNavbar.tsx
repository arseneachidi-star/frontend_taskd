
'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, Bell, User, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { api } from '@/lib/api';
import { logout, useCurrentUser } from '@/lib/auth';

type Mode = 'delegator' | 'collaborator';

interface AppNavbarProps {
  // Espace affiché. Utile seulement pour un compte qui a les deux rôles.
  mode?: Mode;
}

const MODE_KEY = 'taskd_mode';

// Lecture du mode enregistré dans le navigateur
const getStoredMode = (): Mode => {
  try {
    return (localStorage.getItem(MODE_KEY) as Mode | null) ?? 'delegator';
  } catch {
    return 'delegator';
  }
};

// Valeur utilisée pendant le rendu côté serveur
const getServerMode = (): Mode => 'delegator';

// Écoute les changements du stockage
const subscribeToMode = (callback: () => void) => {
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener('storage', callback);
  };
};

export function AppNavbar({ mode: modeProp }: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const storedMode = useSyncExternalStore(
    subscribeToMode,
    getStoredMode,
    getServerMode
  );

  const [unreadNotif, setUnreadNotif] = useState(0);
  const [unreadMsg, setUnreadMsg] = useState(0);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // On mémorise l'espace visité pour les pages communes
  useEffect(() => {
    if (!modeProp) return;

    try {
      localStorage.setItem(MODE_KEY, modeProp);
    } catch {
      /* stockage indisponible */
    }
  }, [modeProp]);

  // Pastilles : nombre de notifications et de messages non lus
  useEffect(() => {
    if (!user) return;

    const load = () => {
      api<{ count: number }>('/notifications/unread-count')
        .then((r) => setUnreadNotif(r.count))
        .catch(() => {});

      api<{ count: number }>('/messages/unread-count')
        .then((r) => setUnreadMsg(r.count))
        .catch(() => {});
    };

    load();

    const timer = setInterval(load, 30000);

    return () => clearInterval(timer);
  }, [user]);

  // Espace effectif : un seul rôle -> imposé ; deux rôles -> celui de la page
  const isDelegator = !!user?.roles.includes('DELEGATOR');
  const isCollaborator = !!user?.roles.includes('COLLABORATOR');
  const hasBoth = isDelegator && isCollaborator;

  const mode: Mode = !user
    ? (modeProp ?? storedMode)
    : hasBoth
    ? (modeProp ?? storedMode)
    : isCollaborator
    ? 'collaborator'
    : 'delegator';

  const navItems =
    mode === 'collaborator'
      ? [
          { href: '/tasks', label: 'Mes offres' },
          { href: '/applications', label: 'Mes candidatures' },
          { href: '/tracking', label: 'Suivi de tâches' },
          { href: '/history', label: 'Historiques' },
        ]
      : [
          { href: '/offers', label: 'Mes offres' },
          { href: '/tasks', label: 'Trouver un postulant' },
          { href: '/tracking', label: 'Suivi de tâches' },
          { href: '/history', label: 'Historiques' },
        ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Logo variant="blue" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === '/offers' && pathname.startsWith('/offers')) ||
                (item.href === '/tasks' && pathname.startsWith('/tasks'));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition-colors ${
                    isActive
                      ? 'text-[#0091EA] font-semibold'
                      : 'text-slate-700 hover:text-[#0091EA]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Bascule d'espace pour les comptes à deux rôles */}
          {hasBoth && (
            <div
              className="hidden sm:flex items-center rounded-full bg-slate-100 p-1 text-xs font-semibold"
              role="group"
              aria-label="Changer d'espace"
            >
              {(['delegator', 'collaborator'] as Mode[]).map((m) => {
                const active = mode === m;

                return (
                  <Link
                    key={m}
                    href={m === 'delegator' ? '/offers' : '/tasks'}
                    aria-current={active ? 'page' : undefined}
                    className={`px-4 py-1.5 rounded-full transition-all ${
                      active
                        ? 'bg-white text-[#0091EA] shadow-sm'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {m === 'delegator' ? 'Délégueur' : 'Collaborateur'}
                  </Link>
                );
              })}
            </div>
          )}

          <Link
            href="/messages"
            aria-label="Messagerie"
            className="relative p-2 text-slate-700 hover:text-[#0091EA] transition-colors"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadMsg > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0091EA]" />
            )}
          </Link>

          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative p-2 text-slate-700 hover:text-[#0091EA] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadNotif > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
            )}
          </Link>

          {/* Profil : réservé aux collaborateurs */}
          {isCollaborator ? (
            <Link
              href="/profile"
              aria-label="Mon profil"
              className="w-9 h-9 rounded-full bg-slate-200 hover:ring-2 hover:ring-[#0091EA] flex items-center justify-center text-slate-600 transition-all overflow-hidden"
            >
              <User className="w-5 h-5" />
            </Link>
          ) : (
            <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600">
              <User className="w-5 h-5" />
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className="p-2 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Confirmation de déconnexion */}
      {confirmLogout && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4 text-center">
            <h3 className="text-base font-extrabold text-slate-900">
              Se déconnecter ?
            </h3>

            <p className="text-xs text-slate-500">
              Êtes-vous sûr de vouloir quitter votre session ?
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="px-6 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="px-6 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
