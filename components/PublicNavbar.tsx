'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';

export function PublicNavbar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/tasks', label: 'Chercher une tâche' },
    { href: '/delegate', label: 'Déléguer une tâche' },
    { href: '/#pourquoi-taskd', label: 'Pourquoi TaskD' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Logo variant="blue" />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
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

        <div className="flex items-center gap-3">
          <Link
            href="/register"
            className="px-5 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:border-[#0091EA] hover:text-[#0091EA] transition-colors"
          >
            S&apos;inscrire
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0091EA] rounded-md hover:bg-[#0077C2] transition-colors shadow-xs"
          >
            Se Connecter
          </Link>
        </div>
      </div>
    </header>
  );
}
