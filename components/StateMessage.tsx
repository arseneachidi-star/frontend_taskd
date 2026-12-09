// Petits messages d'état partagés : chargement, erreur, liste vide
export function Loading({ text = 'Chargement…' }: { text?: string }) {
  return <p className="py-10 text-center text-xs text-slate-400">{text}</p>;
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="my-4 rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
      {message}
    </p>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-xs text-slate-400">{text}</p>;
}
