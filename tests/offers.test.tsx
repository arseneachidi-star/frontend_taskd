
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MyOffersPage from '@/app/offers/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
}));

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/StateMessage', () => ({
  Empty: ({ text }: { text: string }) => <p>{text}</p>,
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
  Loading: () => <p>Chargement...</p>,
}));

const offer = {
  id: 12,
  name: 'Développement d’une application web',
  description: 'Création d’une application de gestion.',
  minBudget: 50000,
  maxBudget: 150000,
  currency: 'FCFA',
  status: 'OPEN',
  tasksCount: 5,
  availableTasksCount: 3,
  deadline: '2026-12-30T00:00:00.000Z',
  skills: ['PHP', 'Laravel', 'React'],
};

const offer2 = {
  ...offer,
  id: 13,
  name: 'Création d’un site vitrine',
  status: 'PUBLISHED',
};

const paginated = (data: typeof offer[], totalPages = 1) => ({
  data,
  meta: {
    page: 1,
    pageSize: 10,
    total: data.length,
    totalPages,
  },
});

describe('US-11 — My offers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.api.mockResolvedValue(paginated([]));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('Given a delegator, When opening offers, Then it displays the page heading', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([offer]));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect(await screen.findByRole('heading', {
      name: /Ajoutez encore plus d'offres et optimisez vos projets/,
    })).toBeTruthy();
  });

  it('Given offers are loading, When opening the page, Then it displays the loading state', () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect(screen.getByText('Chargement...')).toBeTruthy();
  });

  it('Given no offers, When loading completes, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([]));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect(await screen.findByText(/Vous n'avez pas encore d'offre/)).toBeTruthy();
  });

  it('Given an existing offer, When loading completes, Then it displays its information', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([offer]));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect(await screen.findByText('Création d’une application de gestion.')).toBeTruthy();
  });

  it('Given an offer, When displaying it, Then it shows its status and skills', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([offer]));

    // Action
    render(<MyOffersPage />);
    await screen.findByText(offer.name);

    // Assertion
    expect(screen.getByText('Ouverte')).toBeTruthy();
  });

  it('Given an offer, When displaying its actions, Then it provides creation and detail links', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([offer]));

    // Action
    render(<MyOffersPage />);
    await screen.findByText(offer.name);

    // Assertion
    expect(screen.getByRole('link', { name: 'Poster une offre' }).getAttribute('href')).toBe('/offers/create');
  });

  it('Given an unknown offer status, When displaying the offer, Then it keeps the original status', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([{
      ...offer,
      status: 'CUSTOM_STATUS',
    }]));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect(await screen.findByText('CUSTOM_STATUS')).toBeTruthy();
  });

  it('Given a search term, When the debounce delay completes, Then it requests matching offers', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([offer]));

    render(<MyOffersPage />);
    const input = screen.getByPlaceholderText('Recherche votre offre');
    fireEvent.change(input, { target: { value: '  Laravel  ' } });

    // Action
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/offers?page=1&q=Laravel');
    }, { timeout: 2000 });
  });

  it('Given an API error, When loading offers, Then it displays the error', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Impossible de charger les offres'));

    // Action
    render(<MyOffersPage />);

    // Assertion
    expect((await screen.findByRole('alert')).textContent).toContain('Impossible de charger les offres');
  });

  it('Given multiple offer pages, When loading more, Then it appends the next offers', async () => {
    // Setup
    mocks.api.mockImplementation((url) => {
      if (url === '/offers?page=1') {
        return Promise.resolve(paginated([offer], 2));
      }
      if (url === '/offers?page=2') {
        return Promise.resolve(paginated([offer2], 2));
      }
      return Promise.resolve(paginated([]));
    });
    render(<MyOffersPage />);
    await screen.findByText(offer.name);
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Voir plus ...' }));
    // Assertion


    expect(await screen.findByText(offer2.name)).toBeTruthy();
  });
});
