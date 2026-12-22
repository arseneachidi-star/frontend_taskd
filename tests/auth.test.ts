
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { api, clearToken, getToken, json } from '../lib/api';
import type { MeDto } from '../lib/auth';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();

  return {
    ...actual,
    api: vi.fn(),
    clearToken: vi.fn(),
    getToken: vi.fn(),
    json: vi.fn(actual.json),
  };
});

const mockUser: MeDto = {
  id: 1,
  firstName: 'Arsene',
  lastName: 'Atchidi',
  username: 'arsene',
  profession: 'Etudiant',
  email: 'arsene@example.com',
  phoneNumber: '00000000',
  roles: ['DELEGATOR'],
};

const mockedApi = vi.mocked(api);
const mockedGetToken = vi.mocked(getToken);
const mockedClearToken = vi.mocked(clearToken);
const mockedUseRouter = vi.mocked(useRouter);

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('TECH-04 — Authentication', () => {
  describe('homeFor', () => {
    it('Given the collaborator role, When choosing the home page, Then tasks are returned', async () => {
      const { homeFor } = await import('../lib/auth');

      const result = homeFor(['COLLABORATOR']);

      expect(result).toBe('/tasks');
    });

    it('Given the delegator role, When choosing the home page, Then offers are returned', async () => {
      const { homeFor } = await import('../lib/auth');

      const result = homeFor(['DELEGATOR']);

      expect(result).toBe('/offers');
    });

    it('Given the admin role, When choosing the home page, Then offers are returned', async () => {
      const { homeFor } = await import('../lib/auth');

      const result = homeFor(['ADMIN']);

      expect(result).toBe('/offers');
    });

    it('Given no roles, When choosing the home page, Then offers are returned', async () => {
      const { homeFor } = await import('../lib/auth');

      const result = homeFor([]);

      expect(result).toBe('/offers');
    });
  });

  describe('fetchMe', () => {
    it('Given no token, When fetching the current user, Then the request is rejected', async () => {
      mockedGetToken.mockReturnValue(null);
      const { fetchMe } = await import('../lib/auth');


      await expect(fetchMe()).rejects.toThrow('Non connecté');
    });

    it('Given a valid token, When fetching the current user, Then the user is returned', async () => {
      mockedGetToken.mockReturnValue('token-1');
      mockedApi.mockResolvedValue(mockUser);
      const { fetchMe } = await import('../lib/auth');

      const result = await fetchMe();

      expect(result).toEqual(mockUser);
    });

    it('Given the same token, When fetching the user twice, Then the API is called once', async () => {
      mockedGetToken.mockReturnValue('same-token');
      mockedApi.mockResolvedValue(mockUser);
      const { fetchMe } = await import('../lib/auth');

      await fetchMe();
      await fetchMe();

      expect(mockedApi).toHaveBeenCalledTimes(1);
    });

    it('Given a changed token, When fetching the user, Then the API is called again', async () => {
      mockedGetToken
        .mockReturnValueOnce('token-1')
        .mockReturnValueOnce('token-2');
      mockedApi.mockResolvedValue(mockUser);
      const { fetchMe } = await import('../lib/auth');

      await fetchMe();
      await fetchMe();

      expect(mockedApi).toHaveBeenCalledTimes(2);
    });

    it('Given a failed request, When fetching the user again, Then the cache is cleared', async () => {
      mockedGetToken.mockReturnValue('token-error');
      mockedApi
        .mockRejectedValueOnce(new Error('Server error'))
        .mockResolvedValueOnce(mockUser);
      const { fetchMe } = await import('../lib/auth');

      await fetchMe().catch(() => undefined);
      const result = await fetchMe();

      expect(result).toEqual(mockUser);
    });
  });

  describe('logout', () => {
    it('Given a connected user, When logging out, Then the logout endpoint is called', async () => {
      mockedApi.mockResolvedValue(undefined);
      const { logout } = await import('../lib/auth');

      await logout();

      expect(mockedApi).toHaveBeenCalledWith('/auth/logout', json('POST'));
    });

    it('Given a connected user, When logging out, Then the token is cleared', async () => {
      mockedApi.mockResolvedValue(undefined);
      const { logout } = await import('../lib/auth');

      await logout();

      expect(mockedClearToken).toHaveBeenCalledOnce();
    });

    it('Given a server failure, When logging out, Then the token is still cleared', async () => {
      mockedApi.mockRejectedValue(new Error('Network error'));
      const { logout } = await import('../lib/auth');

      await logout();

      expect(mockedClearToken).toHaveBeenCalledOnce();
    });
  });

  describe('useCurrentUser', () => {
    it('Given no token, When using the hook, Then the user remains null', async () => {
      mockedGetToken.mockReturnValue(null);
      mockedUseRouter.mockReturnValue({ replace: vi.fn() } as never);
      const { useCurrentUser } = await import('../lib/auth');

      const { result } = renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(result.current.user).toBeNull();
      });
    });

    it('Given no token, When using the hook, Then loading becomes false', async () => {
      mockedGetToken.mockReturnValue(null);
      mockedUseRouter.mockReturnValue({ replace: vi.fn() } as never);
      const { useCurrentUser } = await import('../lib/auth');

      const { result } = renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it('Given no token, When using the hook with redirection, Then login is opened', async () => {
      const replace = vi.fn();
      mockedGetToken.mockReturnValue(null);
      mockedUseRouter.mockReturnValue({ replace } as never);
      const { useCurrentUser } = await import('../lib/auth');

      renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(replace).toHaveBeenCalledWith('/login');
      });
    });

    it('Given no token, When using the hook without redirection, Then login is not opened', async () => {
      const replace = vi.fn();
      mockedGetToken.mockReturnValue(null);
      mockedUseRouter.mockReturnValue({ replace } as never);
      const { useCurrentUser } = await import('../lib/auth');
      renderHook(() => useCurrentUser(false));
      await act(async () => {
        await Promise.resolve();
      });


      expect(replace).not.toHaveBeenCalled();
    });

    it('Given a valid token, When using the hook, Then the user is loaded', async () => {
      mockedGetToken.mockReturnValue('hook-token');
      mockedApi.mockResolvedValue(mockUser);
      mockedUseRouter.mockReturnValue({ replace: vi.fn() } as never);
      const { useCurrentUser } = await import('../lib/auth');

      const { result } = renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser);
      });
    });

    it('Given a valid token, When loading the user, Then loading becomes false', async () => {
      mockedGetToken.mockReturnValue('hook-token');
      mockedApi.mockResolvedValue(mockUser);
      mockedUseRouter.mockReturnValue({ replace: vi.fn() } as never);
      const { useCurrentUser } = await import('../lib/auth');

      const { result } = renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it('Given a failed user request, When using the hook, Then the token is cleared', async () => {
      mockedGetToken.mockReturnValue('expired-token');
      mockedApi.mockRejectedValue(new Error('Unauthorized'));
      mockedUseRouter.mockReturnValue({ replace: vi.fn() } as never);
      const { useCurrentUser } = await import('../lib/auth');

      renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(mockedClearToken).toHaveBeenCalled();
      });
    });

    it('Given a failed user request, When using the hook, Then login is opened', async () => {
      const replace = vi.fn();
      mockedGetToken.mockReturnValue('expired-token');
      mockedApi.mockRejectedValue(new Error('Unauthorized'));
      mockedUseRouter.mockReturnValue({ replace } as never);
      const { useCurrentUser } = await import('../lib/auth');

      renderHook(() => useCurrentUser());

      await waitFor(() => {
        expect(replace).toHaveBeenCalledWith('/login');
      });
    });
  });
});
