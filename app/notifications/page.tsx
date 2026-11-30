import Link from 'next/link';
import { Bell } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';

export default function NotificationsPage() {
  const notifications = [
    {
      id: 'n-1',
      title: 'Nouvelle candidature reçue',
      body: 'HESSANON Jim a obtenu 65% au quiz pour la tâche Back-End Developer.',
      time: 'Il y a 10 min',
      href: '/candidates/cand-1',
    },
    {
      id: 'n-2',
      title: 'Sélection confirmée',
      body: 'KAKPA Karis vous a sélectionné pour l’offre Conception de site Web.',
      time: 'Il y a 1 heure',
      href: '/quiz/q-1/result?score=65',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Notifications</h1>

        <div className="space-y-4">
          {notifications.map((n) => (
            <Link
              key={n.id}
              href={n.href}
              className="block bg-white rounded-2xl p-5 shadow-xs border border-slate-100 hover:border-[#0091EA]/40 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900">{n.title}</h2>
                    <span className="text-[11px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{n.body}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
