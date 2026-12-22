import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(() => ({ method: 'POST' })),
  push: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/StateMessage', () => ({
  Empty: ({ text }: { text: string }) => <p>{text}</p>,
  ErrorBox: ({ message }: { message?: string }) => message ? <p role="alert">{message}</p> : null,
  Loading: () => <p>Chargement...</p>,
}));

vi.mock('@/components/Avatar', () => ({
  Avatar: ({ first, last }: { first: string; last: string }) => <div>{first} {last}</div>,
}));

vi.mock('@/components/ScoreGauge', () => ({
  ScoreGauge: ({ score }: { score: number }) => <span>{score}%</span>,
}));

import OfferDetailDelegatorPage from '@/app/offers/[id]/page';

const task = {
  id: 101,
  name: 'Développer le backend',
  description: 'Créer une API avec Laravel.',
  deadline: '2026-12-30T00:00:00.000Z',
  status: 'DRAFT',
  minBudget: 30000,
  maxBudget: 80000,
  requiredLevel: 'INTERMEDIATE',
  placesCount: 2,
  skills: [
    { skill: { id: 1, name: 'PHP' } },
    { skill: { id: 2, name: 'Laravel' } },
  ],
  _count: { applications: 1 },
};

const task2 = {
  ...task,
  id: 102,
  name: 'Créer le frontend',
  status: 'PUBLISHED',
  skills: [{ skill: { id: 3, name: 'React' } }],
};

const offer = {
  id: 12,
  name: 'Application de gestion',
  description: 'Développer une application web.',
  minBudget: 50000,
  maxBudget: 150000,
  currency: 'FCFA',
  status: 'OPEN',
  tasks: [task, task2],
};

const candidate = {
  collaboratorId: 7,
  taskId: 101,
  status: 'PENDING',
  motivationMessage: 'Je maîtrise Laravel et PHP.',
  agreedAmount: null,
  employeeResponseDate: null,
  decisionDate: null,
  quizScore: 85,
  rating: 4.5,
  reviewsCount: 3,
  collaborator: {
    user: {
      id: 7,
      firstName: 'Marie',
      lastName: 'Diallo',
      username: 'marie',
      profession: 'Développeuse web',
    },
    jobProfiles: [{ title: 'Développeuse' }],
    cv: {
      function: 'Développeuse Laravel',
      biography: 'Expérience en développement web.',
      skills: [],
    },
  },
};

const offerParams = Promise.resolve({ id: '12' });

async function renderPage() {
  await act(async () => {
    render(
      <Suspense fallback={<p>Chargement...</p>}>
        <OfferDetailDelegatorPage params={offerParams} />
      </Suspense>,
    );

    await offerParams;
  });
}

function setupDefault() {
  mocks.api.mockImplementation((url: string) => {
    if (url === '/offers/12') return Promise.resolve(offer);
    if (url === '/tasks/101/applications') {
      return Promise.resolve({ data: [] });
    }
    if (url === '/tasks/102/applications') {
      return Promise.resolve({ data: [] });
    }
    return Promise.resolve({});
  });
}

afterEach(() => cleanup());

describe('US-12 — Offer detail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupDefault();
  });

  it('Given an offer is loading, When opening the page, Then it displays the loading state', async () => {
    mocks.api.mockReturnValue(new Promise(() => {}));

    await renderPage();

    expect(await screen.findByText('Chargement...')).toBeTruthy();
  });

  it('Given an existing offer, When loading completes, Then it displays the offer details', async () => {
    await renderPage();


    expect(await screen.findByRole('heading', { name: /Application de gestion/ })).toBeTruthy();
  });

  it('Given an offer, When displaying its summary, Then it shows its budget and status', async () => {
    await renderPage();


    expect(await screen.findByText(/FCFA/)).toBeTruthy();
  });

  it('Given tasks have skills, When displaying the offer, Then it shows unique skills', async () => {
    await renderPage();


    expect((await screen.findAllByText('Laravel')).length).toBeGreaterThan(0);
  });

  it('Given an offer with no tasks, When loading completes, Then it displays the empty task state', async () => {
    mocks.api.mockImplementation((url: string) => {
      if (url === '/offers/12') return Promise.resolve({ ...offer, tasks: [] });
      return Promise.resolve({ data: [] });
    });

    await renderPage();

    expect(await screen.findByText(/Cette offre n'a pas encore de tâche/)).toBeTruthy();
  });

  it('Given multiple tasks, When selecting another task, Then it displays the selected task', async () => {
    await renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Créer le frontend' }));

    expect((await screen.findAllByText('Créer le frontend')).length).toBeGreaterThan(0);
  });

  it('Given a task without candidates, When candidates finish loading, Then it displays the empty state', async () => {
    await renderPage();


    expect(await screen.findByText('Aucun candidat pour cette tâche pour le moment.')).toBeTruthy();
  });

  it('Given a candidate, When applications load, Then it displays candidate information', async () => {
    mocks.api.mockImplementation((url: string) => {
      if (url === '/offers/12') return Promise.resolve(offer);
      if (url === '/tasks/101/applications') return Promise.resolve({ data: [candidate] });
      return Promise.resolve({ data: [] });
    });

    await renderPage();

    expect((await screen.findAllByText('Marie Diallo')).length).toBeGreaterThan(0);
  });

  it('Given a candidate with a quiz score, When displaying the candidate, Then it shows the score', async () => {
    mocks.api.mockImplementation((url: string) => {
      if (url === '/offers/12') return Promise.resolve(offer);
      if (url === '/tasks/101/applications') return Promise.resolve({ data: [candidate] });
      return Promise.resolve({ data: [] });
    });

    await renderPage();

    expect(await screen.findByText('85%')).toBeTruthy();
  });

  it('Given a draft task, When displaying its actions, Then it provides the publish button', async () => {
    await renderPage();


    expect(await screen.findByRole('button', { name: 'Publier la tâche' })).toBeTruthy();
  });

  it('Given a draft task, When publishing it, Then it sends the publish request', async () => {
    await renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Publier la tâche' }));

    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/tasks/101/publish', { method: 'POST' });
    });
  });

  it('Given a draft task, When cancelling it, Then it sends the cancel request', async () => {
    await renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Annuler la tâche' }));

    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/tasks/101/cancel', { method: 'POST' });
    });
  });

  it('Given an offer, When displaying navigation, Then it provides task creation and tracking links', async () => {
    await renderPage();

    await screen.findByRole('heading', { name: /Application de gestion/ });

    expect(document.querySelector('a[href="/tracking"]')).toBeTruthy();
  });

  it('Given an offer, When displaying its actions, Then it links to task creation', async () => {
    await renderPage();


    expect(await screen.findByRole('link', { name: 'Ajouter une tâche' })).toBeTruthy();
  });

  it('Given a candidate, When displaying the candidate card, Then it links to the candidate profile', async () => {
    mocks.api.mockImplementation((url: string) => {
      if (url === '/offers/12') return Promise.resolve(offer);
      if (url === '/tasks/101/applications') return Promise.resolve({ data: [candidate] });
      return Promise.resolve({ data: [] });
    });

    await renderPage();

    expect(await screen.findByRole('link', { name: 'Voir plus' })).toBeTruthy();
  });

  it('Given the offer API fails, When loading the page, Then it displays the error', async () => {
    mocks.api.mockRejectedValue(new Error('Impossible de charger cette offre'));

    await renderPage();

    expect((await screen.findByRole('alert')).textContent).toContain('Impossible de charger cette offre');
  });
});
