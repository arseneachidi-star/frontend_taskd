import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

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

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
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

import BrowseTasksPage from '@/app/tasks/page';

const skills = [
  { id: 1, name: 'React' },
  { id: 2, name: 'PHP' },
];

const offerOne = {
  id: 1,
  name: 'Développeur frontend',
  description: 'Créer une interface web moderne.',
  skills: ['React', 'JavaScript'],
  currency: 'FCFA',
  minBudget: 50000,
  maxBudget: 100000,
  deadline: '2026-12-30T00:00:00.000Z',
  delegatorName: 'Entreprise A',
};

const offerTwo = {
  id: 2,
  name: 'Développeur backend',
  description: 'Développer une API.',
  skills: ['PHP', 'Laravel'],
  currency: 'FCFA',
  minBudget: 75000,
  maxBudget: 150000,
  deadline: '2026-12-31T00:00:00.000Z',
  delegatorName: 'Entreprise B',
};

const paginated = (data: typeof offerOne[] = [offerOne], totalPages = 1) => ({
  data,
  meta: { totalPages },
});

beforeEach(() => {
  mocks.api.mockReset();

  mocks.api.mockImplementation((url: string) => {
    if (url === '/skills') return Promise.resolve(skills);
    return Promise.resolve(paginated());
  });
});

afterEach(() => {
  cleanup();
});

describe('US-18 — Browse and search tasks', () => {
  it('Given a visitor opens the page, When the page loads, Then it displays the available offers', async () => {
    // Setup
    render(<BrowseTasksPage />);

    // Action
    const offer = await screen.findByText('Développeur frontend');

    // Assertion
    expect(offer).toBeTruthy();
  });

  it('Given the page is opened, When skills are loaded, Then it displays the skill filters', async () => {
    // Setup
    render(<BrowseTasksPage />);

    // Action
    const reactFilter = await screen.findByRole('button', { name: 'React' });

    // Assertion
    expect(reactFilter).toBeTruthy();
  });

  it('Given offers are available, When viewing an offer, Then it displays its details and navigation links', async () => {
    // Setup
    render(<BrowseTasksPage />);

    // Action
    await screen.findByText('Développeur frontend');

    // Assertion
    expect(screen.getByRole('link', { name: 'Postuler' }).getAttribute('href')).toBe('/tasks/1');
  });

  it('Given a visitor selects a skill, When the filter is applied, Then it requests offers for that skill', async () => {
    // Setup
    render(<BrowseTasksPage />);
    await screen.findByRole('button', { name: 'React' });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'React' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/marketplace/offers?page=1&skillId=1');
    });
  });

  it('Given a visitor enters a search, When the debounce delay passes, Then it requests matching offers', async () => {
    // Setup
    render(<BrowseTasksPage />);
    await screen.findByText('Développeur frontend');

    // Action
    fireEvent.change(screen.getByPlaceholderText('Recherche votre offre'), {
      target: { value: 'Laravel' },
    });

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/marketplace/offers?page=1&q=Laravel');
    }, { timeout: 2000 });
  });

  it('Given no offer matches the request, When loading finishes, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);
      return Promise.resolve(paginated([], 1));
    });

    // Action
    render(<BrowseTasksPage />);

    // Assertion
    expect(await screen.findByText('Aucune offre ne correspond à votre recherche.')).toBeTruthy();
  });

  it('Given the offers API returns an error, When the page loads, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);
      return Promise.reject(new Error('Erreur serveur'));
    });

    // Action
    render(<BrowseTasksPage />);

    // Assertion
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('Given several pages of offers exist, When clicking see more, Then it loads the next page', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);
      if (url.includes('page=1')) return Promise.resolve(paginated([offerOne], 2));
      return Promise.resolve(paginated([offerTwo], 2));
    });
    render(<BrowseTasksPage />);
    await screen.findByText('Développeur frontend');
    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Voir plus ...' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith('/marketplace/offers?page=2');
    });
  });

  it('Given the next page is loaded, When more offers are returned, Then it appends them to the list', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);
      if (url.includes('page=1')) return Promise.resolve(paginated([offerOne], 2));
      return Promise.resolve(paginated([offerTwo], 2));
    });
    render(<BrowseTasksPage />);
    await screen.findByText('Développeur frontend');
    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Voir plus ...' }));
    // Assertion


    expect(await screen.findByText('Développeur backend')).toBeTruthy();
  });

  it('Given the visitor selects all skills, When the filter is reset, Then it requests all offers', async () => {
    // Setup
    render(<BrowseTasksPage />);
    await screen.findByRole('button', { name: 'React' });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Tout' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/marketplace/offers?page=1');
    });
  });
});
