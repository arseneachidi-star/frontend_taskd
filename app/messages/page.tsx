'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ErrorBox } from '@/components/StateMessage';
import { api, json } from '@/lib/api';
import { useCurrentUser } from '@/lib/auth';
import type { ConversationDto, MessageDto, Paginated } from '@/lib/types';

function Messages() {
  const { user } = useCurrentUser();
  const toParam = useSearchParams().get('to'); // ?to=ID : ouvre directement une conversation
  const [convs, setConvs] = useState<ConversationDto[]>([]);
  const [peerId, setPeerId] = useState<number | null>(toParam ? Number(toParam) : null);
  const [thread, setThread] = useState<MessageDto[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  const loadConvs = useCallback(() => {
    api<ConversationDto[]>('/messages/conversations').then(setConvs).catch((e) => setError(e.message));
  }, []);

  const loadThread = useCallback((id: number) => {
    api<Paginated<MessageDto>>(`/messages/with/${id}`).then((r) => setThread(r.data)).catch((e) => setError(e.message));
  }, []);

  useEffect(loadConvs, [loadConvs]);

  // Conversation ouverte : rafraîchie toutes les 10 s
  useEffect(() => {
    if (!peerId) return;
    loadThread(peerId);
    const t = setInterval(() => loadThread(peerId), 10000);
    return () => clearInterval(t);
  }, [peerId, loadThread]);

  useEffect(() => bottom.current?.scrollIntoView({ behavior: 'smooth' }), [thread]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !peerId) return;
    try {
      await api('/messages', json('POST', { receiverId: peerId, content: draft.trim() }));
      setDraft('');
      loadThread(peerId);
      loadConvs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    }
  };

  // Nom affiché de l'interlocuteur (connu si une conversation existe déjà)
  const peer = convs.find((c) => c.peer.id === peerId)?.peer;

  return (
    <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Messagerie</h1>
      <ErrorBox message={error} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Liste des conversations */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-3 space-y-1 max-h-[460px] overflow-y-auto">
          {convs.length === 0 && <p className="text-xs text-slate-400 p-3">Aucune conversation.</p>}
          {convs.map((c) => (
            <button
              key={c.peer.id}
              type="button"
              onClick={() => setPeerId(c.peer.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg cursor-pointer ${peerId === c.peer.id ? 'bg-[#E6F4FD]' : 'hover:bg-slate-50'}`}
            >
              <p className="text-xs font-extrabold text-slate-900 flex justify-between">
                {c.peer.firstName} {c.peer.lastName}
                {c.unread > 0 && <span className="px-1.5 rounded-full bg-[#0091EA] text-white text-[10px]">{c.unread}</span>}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{c.lastMessage.content}</p>
            </button>
          ))}
        </div>

        {/* Conversation */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-xs border border-slate-100 p-6 flex flex-col h-[460px]">
          {!peerId ? (
            <p className="m-auto text-xs text-slate-400">Choisissez une conversation.</p>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-4 mb-4">
                <p className="text-sm font-extrabold text-slate-900">{peer ? `${peer.firstName} ${peer.lastName}` : `Utilisateur n°${peerId}`}</p>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {thread.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-md px-4 py-3 rounded-2xl text-xs leading-relaxed ${m.senderId === user?.id ? 'ml-auto bg-[#0091EA] text-white' : 'bg-slate-100 text-slate-800'}`}
                  >
                    {m.content}
                  </div>
                ))}
                <div ref={bottom} />
              </div>
              <form onSubmit={handleSend} className="mt-4 pt-3 border-t border-slate-100 flex gap-3">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0091EA]"
                />
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Send className="w-3.5 h-3.5" />
                  <span>Envoyer</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar />
      {/* Suspense requis par Next quand on lit useSearchParams */}
      <Suspense fallback={null}>
        <Messages />
      </Suspense>
      <Footer />
    </div>
  );
}
