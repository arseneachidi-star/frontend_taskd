'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';

export default function MessagesPage() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'them', text: 'Bonjour, j’ai bien reçu les maquettes Figma pour la page d’accueil.' },
    { id: 2, sender: 'me', text: 'Parfait Jim ! N’hésite pas si tu as besoin des assets complémentaires.' },
  ]);
  const [draft, setDraft] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages([...messages, { id: Date.now(), sender: 'me', text: draft.trim() }]);
    setDraft('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Messagerie</h1>

        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 flex flex-col h-[460px]">
          <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold text-slate-900">HESSANON Jim</p>
              <p className="text-[11px] text-slate-400">Offre : Conception de site web</p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600">En ligne</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-md px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'me'
                    ? 'ml-auto bg-[#0091EA] text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="mt-4 pt-3 border-t border-slate-100 flex gap-3">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Écrivez votre message..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0091EA]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Envoyer</span>
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
