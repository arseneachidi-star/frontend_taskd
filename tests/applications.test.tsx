import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MyApplicationsPage from '../app/applications/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: vi.fn((method: string) => ({ method }),
  ),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

const application = {
  collaboratorId: 5,
  taskId: 12,
  status: 'SENT',
  motivationMessage: 'Je suis intéressé.',
  agreedAmount: null,
  applicationDate: '2026-12-10T10:00:00.000Z',
  decisionDate: null,
  employeeResponseDate: null,
  task: {
    id: 12,
    name: 'Créer un site web',
    deadline: '2026-12-30T10:00:00.000Z',
    status: 'OPEN',
    offer: {
      id: 2,
      name: 'Projet web',
      delegator: {
        user: {
          firstName: 'Jean',
          lastName: 'Dupont',
        },
      },
    },
  },
};

const paginated = (data: typeof application[], totalPages = 1) => ({
  data,
  meta: {
    page: 1,
    pageSize: 10,
    total: data.length,
    totalPages,
  },
});

beforeEach(() => {
  mocks.api.mockReset();
});

afterEach(() => {
  cleanup();
});

describe('US-06 — My applications', () => {
  it('Given an application list, When opening the page, Then it displays the application task', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([application]));

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByText('Créer un site web')).toBeTruthy();
  });

  it('Given no applications, When opening the page, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([]));

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByText("Vous n'avez pas encore postulé.")).toBeTruthy();
  });

  it('Given an API error, When loading applications, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Erreur serveur'));

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByText('Erreur serveur')).toBeTruthy();
  });

  it('Given an accepted application awaiting confirmation, When displaying the list, Then it shows the confirmation actions', async () => {
    // Setup
    mocks.api.mockResolvedValue(
      paginated([{ ...application, status: 'ACCEPTED', employeeResponseDate: null }]),
    );

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByRole('button', { name: 'Accepter' })).toBeTruthy();
  });

  it('Given a sent application, When displaying the list, Then it shows the withdrawal action', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([application]));

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByRole('button', { name: 'Retirer' })).toBeTruthy();
  });

  it('Given more than one page of applications, When loading the first page, Then it displays the load more button', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([application], 2));

    // Action
    render(<MyApplicationsPage />);

    // Assertion
    expect(await screen.findByRole('button', { name: 'Voir plus ...' })).toBeTruthy();
  });

  it('Given a sent application, When withdrawing it, Then it calls the withdrawal endpoint', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([application]));
    render(<MyApplicationsPage />);
    await screen.findByRole('button', { name: 'Retirer' });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Retirer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith('/applications/12/withdraw', { method: 'POST' });
    });
  });

  it('Given an accepted application, When confirming it, Then it calls the confirmation endpoint', async () => {
    // Setup
    mocks.api.mockResolvedValue(
      paginated([{ ...application, status: 'ACCEPTED', employeeResponseDate: null }]),
    );
    render(<MyApplicationsPage />);
    await screen.findByRole('button', { name: 'Accepter' });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Accepter' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith('/applications/12/confirm', { method: 'POST' });
    });
  });

  it('Given multiple application pages, When clicking see more, Then it requests the second page', async () => {
    // Setup
    const secondApplication = {
      ...application,
      taskId: 13,
      task: {
        ...application.task,
        id: 13,
        name: 'Deuxième tâche',
      },
    };
    mocks.api
      .mockResolvedValueOnce(paginated([application], 2))
      .mockResolvedValueOnce(paginated([secondApplication], 2));
    // Action
    render(<MyApplicationsPage />);
    await screen.findByText('Créer un site web');
    fireEvent.click(screen.getByRole('button', { name: 'Voir plus ...' }));
    // Assertion


    expect(await screen.findByText('Deuxième tâche')).toBeTruthy();
  });

  it('Given an accepted application awaiting confirmation, When declining it, Then it calls the decline endpoint', async () => {
    // Setup
    mocks.api.mockResolvedValue(
      paginated([{ ...application, status: 'ACCEPTED', employeeResponseDate: null }]),
    );
    render(<MyApplicationsPage />);
    await screen.findByRole('button', { name: 'Décliner' });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Décliner' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith('/applications/12/decline', { method: 'POST' });
    });
  });

});
