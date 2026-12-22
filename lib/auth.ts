
'use client';

// Utilisateur connecté : lecture (avec cache), redirection si non connecté, déconnexion
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, clearToken, getToken, json } from './api';

export type Role = 'DELEGATOR' | 'COLLABORATOR' | 'ADMIN';

// Réponse de GET /auth/me
export interface MeDto {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  profession: string;
  email: string;
  phoneNumber: string;
  roles: Role[];
}

// Cache : évite de rappeler /auth/me à chaque composant (navbar + page)
let cache: { token: string; promise: Promise<MeDto> } | null = null;

export function fetchMe(): Promise<MeDto> {
  const token = getToken();

  if (!token) {
    return Promise.reject(new Error('Non connecté'));
  }

  if (cache && cache.token === token) {
    return cache.promise;
  }

  const promise = api<MeDto>('/auth/me');
  cache = { token, promise };

  // Si l'appel échoue, on vide le cache pour pouvoir réessayer
  promise.catch(() => {
    if (cache?.promise === promise) {
      cache = null;
    }
  });

  return promise;
}

// Page d'accueil selon les rôles : collaborateur -> tâches, sinon -> mes offres
export const homeFor = (roles: Role[]): string =>
  roles.includes('COLLABORATOR') ? '/tasks' : '/offers';

// Hook : renvoie l'utilisateur connecté ; redirige vers /login s'il ne l'est pas
export function useCurrentUser(redirect = true) {
  const router = useRouter();
  const [user, setUser] = useState<MeDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    if (!getToken()) {
      if (redirect) {
        router.replace('/login');
      }

      // Mise à jour asynchrone pour éviter un setState direct dans l'effet
      Promise.resolve().then(() => {
        if (alive) {
          setLoading(false);
        }
      });

      return () => {
        alive = false;
      };
    }

    fetchMe()
      .then((u) => {
        if (alive) {
          setUser(u);
        }
      })
      .catch(() => {
        clearToken();
        cache = null;

        if (redirect) {
          router.replace('/login');
        }
      })
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [redirect, router]);

  return { user, loading };
}

// Déconnexion : invalide la session côté back puis oublie le jeton
export async function logout(): Promise<void> {
  try {
    await api('/auth/logout', json('POST'));
  } catch {
    // Même si le back est injoignable, on se déconnecte localement
  }

  clearToken();
  cache = null;
}
