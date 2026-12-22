import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import CandidateProfilePage from '../app/candidates/[id]/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  push: vi.fn(),
  back: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: vi.fn((method: string, body?: unknown) => ({ method, body })),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('task=12'),
  useRouter: () => ({
    push: mocks.push,
    back: mocks.back,
  }),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

const candidateParams = Promise.resolve({ id: '5' });

const profile = {
  user: {
    id: 5,
    firstName: 'Paul',
    lastName: 'Martin',
    username: 'paul',
    profession: 'Développeur',
    email: 'paul@example.com',
    phoneNumber: '97000000',
  },
  jobProfiles: [],
  cv: {
    function: 'Développeur web',
    biography: 'Développeur passionné.',
    experiences: [],
    skills: [],
  },
  rating: 4.5,
  reviewsCount: 2,
  completedTasks: 8,
};

const candidate = {
  collaboratorId: 5,
  taskId: 12,
  status: 'SENT',
  motivationMessage: 'Je suis motivé.',
  agreedAmount: null,
  employeeResponseDate: null,
  decisionDate: null,
  quizScore: 85,
  rating: 4.5,
  reviewsCount: 2,
  collaborator: {
    user: {
      id: 5,
      firstName: 'Paul',
      lastName: 'Martin',
      username: 'paul',
      profession: 'Développeur',
    },
    jobProfiles: [],
    cv: null,
  },
};

const reviews = {
  data: [],
  meta: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  },
  average: null,
};

function setupApi(status = 'SENT') {
  mocks.api.mockImplementation((url: string) => {
    if (url === '/collaborators/5') return Promise.resolve(profile);
    if (url === '/users/5/reviews') return Promise.resolve(reviews);
    if (url === '/tasks/12') return Promise.resolve({ minBudget: 5000 });

    if (url.startsWith('/tasks/12/applications')) {
      return Promise.resolve({
        data: [{ ...candidate, status }],
        meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
      });
    }

    return Promise.resolve({});
  });
}

beforeEach(() => {
  mocks.api.mockReset();
  mocks.push.mockReset();
  mocks.back.mockReset();
});

afterEach(() => {
  cleanup();
});

describe('US-08 — Candidate profile', () => {
  it('Given a valid candidate, When opening the profile, Then it displays the candidate name', async () => {
    // Setup
    setupApi();

    // Action
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });

    // Assertion
    expect(await screen.findByRole('heading', { name: 'Paul Martin' })).toBeTruthy();
  });

  it('Given a candidate with a pending application, When opening the profile, Then it displays the accept action', async () => {
    // Setup
    setupApi('SENT');

    // Action
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });

    // Assertion
    expect(await screen.findByRole('button', { name: 'Accepter' })).toBeTruthy();
  });

  it('Given a candidate with a pending application, When opening the profile, Then it displays the refusal action', async () => {
    // Setup
    setupApi('SENT');

    // Action
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });

    // Assertion
    expect(await screen.findByRole('button', { name: 'Refuser' })).toBeTruthy();
  });

  it('Given a candidate with a pending application, When refusing the application, Then it calls the refusal endpoint', async () => {
    // Setup
    setupApi();
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });
    await screen.findByRole('button', { name: 'Refuser' });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Refuser' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/12/applications/5/refuse',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given a pending application, When opening the acceptance form, Then it displays the agreed amount input', async () => {
    // Setup
    setupApi();
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });
    await screen.findByRole('button', { name: 'Accepter' });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Accepter' }));

    // Assertion
    expect(screen.getByRole('spinbutton')).toBeTruthy();
  });

  it('Given a candidate profile, When clicking the back button, Then it navigates to the previous page', async () => {
    // Setup
    setupApi();
    await act(async () => {
      render(
        <Suspense fallback={<div>Chargement du profil...</div>}>
          <CandidateProfilePage params={candidateParams} />
        </Suspense>,
      );
    });
    await screen.findByRole('heading', { name: 'Paul Martin' });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));

    // Assertion
    expect(mocks.back).toHaveBeenCalled();
  });
});
