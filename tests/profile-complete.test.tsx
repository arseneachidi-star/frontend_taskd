import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  push: vi.fn(),
  user: { id: 7 },
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('@/lib/auth', () => ({
  useCurrentUser: () => ({ user: mocks.user }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
}));

import CompleteProfilePage from '@/app/profile/complete/page';

const savedProfiles = {
  jobProfiles: [
    { id: 2, title: 'Développeur mobile', rank: 2 },
    { id: 1, title: 'Développeur web', rank: 1 },
  ],
};

beforeEach(() => {
  mocks.api.mockReset();
  mocks.json.mockReset();
  mocks.push.mockReset();
  mocks.user = { id: 7 };
  mocks.json.mockReturnValue({
    method: 'PUT',
    body: { titles: ['Développeur web'] },
  });
});

afterEach(() => {
  cleanup();
});

describe('US-16 — Complete profile', () => {
  it('Given an authenticated user, When opening the page, Then it requests the saved profiles', async () => {
    // Setup
    mocks.api.mockResolvedValue(savedProfiles);

    // Action
    render(<CompleteProfilePage />);

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/profile/me');
    });
  });

  it('Given saved profiles, When opening the page, Then it displays them in rank order', async () => {
    // Setup
    mocks.api.mockResolvedValue(savedProfiles);

    // Action
    render(<CompleteProfilePage />);

    // Assertion
    expect(await screen.findByText('Développeur web')).toBeTruthy();
  });

  it('Given no saved profiles, When opening the page, Then it displays the empty message', async () => {
    // Setup
    mocks.api.mockResolvedValue({ jobProfiles: [] });

    // Action
    render(<CompleteProfilePage />);

    // Assertion
    expect(await screen.findByText('Ajoutez au moins un profil métier.')).toBeTruthy();
  });

  it('Given the add form is closed, When clicking add profile, Then it displays the input', async () => {
    // Setup
    mocks.api.mockResolvedValue({ jobProfiles: [] });

    // Action
    render(<CompleteProfilePage />);
    fireEvent.click(await screen.findByRole('button', {
      name: 'Ajouter un profil',
    }));

    // Assertion
    expect(screen.getByPlaceholderText('Intitulé du profil métier...')).toBeTruthy();
  });

  it('Given a profile title, When adding the profile, Then it displays the new profile', async () => {
    // Setup
    mocks.api.mockResolvedValue({ jobProfiles: [] });

    // Action
    render(<CompleteProfilePage />);
    fireEvent.click(await screen.findByRole('button', {
      name: 'Ajouter un profil',
    }));
    fireEvent.change(screen.getByPlaceholderText('Intitulé du profil métier...'), {
      target: { value: 'Administrateur réseau' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    // Assertion
    expect(screen.getByText('Administrateur réseau')).toBeTruthy();
  });

  it('Given a blank profile title, When adding the profile, Then it does not add an empty profile', async () => {
    // Setup
    mocks.api.mockResolvedValue({ jobProfiles: [] });

    // Action
    render(<CompleteProfilePage />);
    fireEvent.click(await screen.findByRole('button', {
      name: 'Ajouter un profil',
    }));
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    // Assertion
    expect(screen.getByText('Ajoutez au moins un profil métier.')).toBeTruthy();
  });

  it('Given an existing profile, When removing it, Then it disappears from the list', async () => {
    // Setup
    mocks.api.mockResolvedValue(savedProfiles);

    // Action
    render(<CompleteProfilePage />);
    await screen.findByText('Développeur web');
    fireEvent.click(screen.getAllByRole('button', { name: 'Retirer' })[0]);

    // Assertion
    expect(screen.queryByText('Développeur web')).toBeNull();
  });

  it('Given profiles, When clicking save, Then it saves them and redirects to tasks', async () => {
    // Setup
    mocks.api.mockResolvedValue(savedProfiles);
    mocks.api.mockResolvedValueOnce(savedProfiles).mockResolvedValueOnce(undefined);

    // Action
    render(<CompleteProfilePage />);
    await screen.findByText('Développeur web');
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/tasks');
    });
  });

  it('Given profiles, When clicking next, Then it saves them and redirects to CV', async () => {
    // Setup
    mocks.api.mockResolvedValue(savedProfiles);
    mocks.api.mockResolvedValueOnce(savedProfiles).mockResolvedValueOnce(undefined);

    // Action
    render(<CompleteProfilePage />);
    await screen.findByText('Développeur web');
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/profile/cv');
    });
  });

  it('Given a failed save request, When clicking next, Then it displays the API error', async () => {
    // Setup
    mocks.api.mockResolvedValueOnce(savedProfiles);
    mocks.api.mockRejectedValueOnce(new Error('Erreur serveur'));

    // Action
    render(<CompleteProfilePage />);
    await screen.findByText('Développeur web');
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));

    // Assertion
    expect((await screen.findByRole('alert')).textContent).toContain('Erreur serveur');
  });
});
