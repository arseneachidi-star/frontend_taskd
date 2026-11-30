'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Bell, User } from 'lucide-react';
import { Logo } from './Logo';

interface AppNavbarProps {
  mode?: 'delegator' | 'collaborator';
}

export function AppNavbar({ mode = 'delegator' }: AppNavbarProps) {
  const pathname = usePathname();

  const navItems =
    mode === 'collaborator'
      ? [
          { href: '/tasks', label: 'Mes offres' },
          { href: '/quiz/q-1', label: 'Mes tests' },
          { href: '/tracking', label: 'Suivi de tâches' },
          { href: '/history', label: 'Historiques' },
        ]
      : [
          { href: '/offers', label: 'Mes offres' },
          { href: '/tasks', label: 'Trouver un postulant' },
          { href: '/tracking', label: 'Suivi de tâches' },
          { href: '/history', label: 'Historiques' },
        ];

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

        <div className="flex items-center gap-5">
          <Link
            href="/messages"
            aria-label="Messagerie"
            className="relative p-2 text-slate-700 hover:text-[#0091EA] transition-colors"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0091EA]" />
          </Link>
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative p-2 text-slate-700 hover:text-[#0091EA] transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
          </Link>
          <Link
            href="/profile/complete"
            aria-label="Mon profil"
            className="w-9 h-9 rounded-full bg-slate-200 hover:ring-2 hover:ring-[#0091EA] flex items-center justify-center text-slate-600 transition-all overflow-hidden"
          >
            <User className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
