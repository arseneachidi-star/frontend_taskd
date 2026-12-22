import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  user: { id: 7 },
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
}));

vi.mock('@/lib/auth', () => ({
  useCurrentUser: () => ({ user: mocks.user }),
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

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/Avatar', () => ({
  Avatar: () => <div>Avatar utilisateur</div>,
}));

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
  Loading: () => <p>Chargement...</p>,
}));

import MyProfilePage from '@/app/profile/page';

const profile = {
  user: {
    id: 7,
    firstName: 'Paul',
    lastName: 'Martin',
    username: 'paul',
    profession: 'Développeur',
    email: 'paul@example.com',
    phoneNumber: '97000000',
  },
  jobProfiles: [
    { id: 2, title: 'Développeur mobile', rank: 2 },
    { id: 1, title: 'Développeur web', rank: 1 },
  ],
  cv: {
    function: 'Développeur web',
    biography: 'Développeur passionné.',
    experiences: [
      {
        id: 1,
        name: 'Stage informatique',
        startDate: '2023-01-01T00:00:00.000Z',
        endDate: null,
        activity: 'Développement web',
      },
    ],
    skills: [
      {
        functionSkill: 'Développement frontend',
        skill: { id: 1, name: 'React' },
      },
    ],
  },
  rating: 4.5,
  reviewsCount: 3,
  completedTasks: 8,
};

beforeEach(() => {
  mocks.api.mockReset();
  mocks.user = { id: 7 };
});

afterEach(() => {
  cleanup();
});

describe('US-15 — User profile', () => {
  it('Given an authenticated user, When opening the profile, Then it requests the user profile', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);

    // Action
    render(<MyProfilePage />);

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/collaborators/7');
    });
  });

  it('Given a valid profile, When opening the page, Then it displays the user information', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect(await screen.findByRole('heading', {
      name: 'Paul Martin',
    })).toBeTruthy();
  });

  it('Given a profile with statistics, When displaying the profile, Then it shows the completed tasks count', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect(await screen.findByText('8')).toBeTruthy();
  });

  it('Given a profile with job profiles, When displaying the profile, Then it shows the job profiles', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect(await screen.findByText('Développeur mobile')).toBeTruthy();
  });

  it('Given a profile with a CV, When displaying the profile, Then it shows the experience and skill', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect(await screen.findByText('Stage informatique')).toBeTruthy();
  });

  it('Given a profile without job profiles or CV information, When displaying it, Then it shows the empty messages', async () => {
    // Setup
    mocks.api.mockResolvedValue({
      ...profile,
      jobProfiles: [],
      cv: {
        function: 'Développeur',
        biography: '',
        experiences: [],
        skills: [],
      },
    });

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect(await screen.findByText('Aucun profil métier renseigné.')).toBeTruthy();
  });

  it('Given a failed profile request, When opening the profile, Then it displays the API error', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Erreur serveur'));

    // Action
    render(<MyProfilePage />);

    // Assertion
    expect((await screen.findByRole('alert')).textContent).toContain('Erreur serveur');
  });

  it('Given a valid profile, When displaying the page, Then it provides the profile editing link', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);
    // Action
    render(<MyProfilePage />);
    // Assertion
    const link = await screen.findByRole('link', {
      name: 'Modifier mes profils',
    });


    expect(link.getAttribute('href')).toBe('/profile/complete');
  });

  it('Given a valid profile, When displaying the page, Then it provides the CV editing link', async () => {
    // Setup
    mocks.api.mockResolvedValue(profile);
    // Action
    render(<MyProfilePage />);
    // Assertion
    const link = await screen.findByRole('link', {
      name: 'Modifier mon CV',
    });


    expect(link.getAttribute('href')).toBe('/profile/cv');
  });
});
