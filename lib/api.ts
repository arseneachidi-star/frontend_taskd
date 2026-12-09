// Client HTTP vers le back NestJS : ajoute l'adresse, le jeton, et transforme les erreurs

// Adresse du back, lue dans .env.local (NEXT_PUBLIC_API_URL)
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// Clé sous laquelle on range le jeton dans le navigateur
const TOKEN_KEY = 'taskd_token';

// Lecture / écriture / suppression du jeton (localStorage : simple pour un projet académique)
export const getToken = (): string | null =>
  typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

// Erreur portant le code HTTP et le message renvoyé par le back
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Fonction générique : appelle le back, ajoute le jeton, gère les erreurs
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  // Pour un envoi de fichier (FormData), le navigateur fixe lui-même le Content-Type
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(isForm ? {} : { 'Content-Type': 'application/json' }),
        // Le back attend "Authorization: Bearer <jeton>"
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    // Back éteint ou adresse incorrecte
    throw new ApiError(0, 'Impossible de joindre le serveur.');
  }

  // 204 = pas de contenu (ex : logout)
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Session expirée : on oublie le jeton
    if (res.status === 401) clearToken();
    // class-validator renvoie parfois un tableau de messages
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new ApiError(res.status, msg ?? 'Erreur serveur');
  }
  return data as T;
}

// Raccourci : corps JSON pour POST / PUT / PATCH
export const json = (method: 'POST' | 'PUT' | 'PATCH', body: unknown = {}): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

// Télécharge une pièce jointe (le lien direct ne marche pas : il faut envoyer le jeton)
export async function downloadFile(fileId: number, name: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${API_URL}/files/${fileId}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new ApiError(res.status, 'Téléchargement impossible');
  // On transforme la réponse en fichier local puis on déclenche le téléchargement
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
