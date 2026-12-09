// Fonctions d'affichage partagées (dates, montants, libellés)

// Date lisible : "15 janvier 2026"
export const fmtDate = (iso?: string | null): string =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

// Montant avec séparateur de milliers : "45 000"
export const fmtAmount = (n: number | null | undefined): string => (n == null ? '—' : n.toLocaleString('fr-FR'));

// "Il y a 10 min", "Il y a 3 h", "Il y a 2 j"
export function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return `Il y a ${Math.floor(hours / 24)} j`;
}

// Niveaux d'une tâche (valeur du back -> libellé)
export const LEVELS = [
  { value: 'BEGINNER', label: 'Débutant' },
  { value: 'INTERMEDIATE', label: 'Intermédiaire' },
  { value: 'CONFIRMED', label: 'Confirmé' },
  { value: 'EXPERT', label: 'Expert' },
] as const;
export const levelLabel = (v?: string | null): string => LEVELS.find((l) => l.value === v)?.label ?? '—';

// Statuts d'une tâche
export const TASK_STATUS: Record<string, string> = {
  DRAFT: 'Brouillon',
  PUBLISHED: 'Publiée',
  SELECTING: 'En sélection',
  ASSIGNED: 'Attribuée',
  IN_PROGRESS: 'En cours',
  DELIVERED: 'Livrée',
  VALIDATED: 'Validée',
  DISPUTED: 'En litige',
  CLOSED: 'Clôturée',
  CANCELLED: 'Annulée',
};

// Statuts d'une offre (déduits de ses tâches)
export const OFFER_STATUS: Record<string, string> = {
  DRAFT: 'Brouillon',
  OPEN: 'Ouverte',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

// Statuts d'une candidature
export const APPLICATION_STATUS: Record<string, string> = {
  SENT: 'En attente',
  ACCEPTED: 'Retenue',
  REFUSED: 'Refusée',
  DECLINED: 'Déclinée',
  WITHDRAWN: 'Retirée',
  EXPIRED: 'Expirée',
};

// Statuts d'un paiement
export const PAYMENT_STATUS: Record<string, string> = {
  PAID: 'Payé',
  ESCROW: 'Séquestre',
  PENDING: 'En attente',
};

// Image de vignette : le back ne stocke pas d'image d'offre, on en choisit une selon l'id
export const thumbFor = (id: number): string => `/images/offer-${(id % 4) + 1}.jpg`;

// Initiales pour les avatars
export const initials = (first?: string, last?: string): string =>
  `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?';

// Mois en français (index 0 = janvier)
export const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

// "2024-03-01T00:00:00.000Z" -> "Mars 2024"
export function monthYear(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
