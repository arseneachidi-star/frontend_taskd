import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import QuizResultPage from '@/app/quiz/[id]/result/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  push: vi.fn(),
  searchGet: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
  useSearchParams: () => ({ get: mocks.searchGet }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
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

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <div role="alert">{message}</div> : null,
}));

const renderPage = async () => {
  await act(async () => {
    render(
      <QuizResultPage params={Promise.resolve({ id: '12' })} />,
    );
  });
};

describe('US-21 — Quiz result', () => {
  beforeEach(() => {
    mocks.api.mockResolvedValue({});
    mocks.json.mockImplementation((method, body) => ({ method, body }));
    mocks.searchGet.mockReturnValue('75');
  });

  afterEach(() => {
    cleanup();
  });

  it('Given a candidate completed a quiz, When opening the result page, Then it displays the score out of 100', async () => {
    // Setup
    mocks.searchGet.mockReturnValue('75');

    // Action
    await renderPage();

    // Assertion
    expect(screen.getByText('75')).toBeTruthy();
  });

  it('Given a candidate views the result, When viewing the navigation links, Then it provides a link back to the offers', async () => {
    // Setup
    await renderPage();

    // Action
    const link = screen.getByRole('link', { name: 'Retour aux offres' });

    // Assertion
    expect(link.getAttribute('href')).toBe('/tasks');
  });

  it('Given a candidate wants to apply, When clicking the application button, Then it sends an application to the task API', async () => {
    // Setup
    await renderPage();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Postuler à cette tâche' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/12/applications',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given an application is accepted, When the request succeeds, Then it redirects to the applications page', async () => {
    // Setup
    await renderPage();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Postuler à cette tâche' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/applications');
    });
  });

  it('Given an application request is pending, When the candidate submits, Then it disables the button and displays the sending label', async () => {
    // Setup
    let resolveRequest!: (value: unknown) => void;
    mocks.api.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    await renderPage();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Postuler à cette tâche' }));
    // Assertion


    expect(screen.getByRole('button', { name: 'Envoi…' }).hasAttribute('disabled')).toBe(true);
    // Cleanup de la requête en attente
    await act(async () => {
      resolveRequest({});
    });
  });

  it('Given the application API returns an error, When the candidate submits, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Impossible de postuler'));
    await renderPage();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Postuler à cette tâche' }));
    // Assertion


    expect((await screen.findByRole('alert')).textContent).toBe('Impossible de postuler');
  });

  it('Given the application API returns an unknown error, When the candidate submits, Then it displays the default error message', async () => {
    // Setup
    mocks.api.mockRejectedValue('Erreur inconnue');
    await renderPage();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Postuler à cette tâche' }));
    // Assertion


    expect((await screen.findByRole('alert')).textContent).toBe('Erreur');
  });
});
