import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  downloadFile: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
  downloadFile: mocks.downloadFile,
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

vi.mock('lucide-react', () => ({
  CheckCircle2: () => <span />,
  Clock: () => <span />,
  Download: () => <span />,
  Paperclip: () => <span />,
  Play: () => <span />,
  Send: () => <span />,
  Star: () => <span />,
  Trash2: () => <span />,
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

vi.mock('@/lib/format', () => ({
  TASK_STATUS: {
    ASSIGNED: 'Attribuée',
    IN_PROGRESS: 'En cours',
    DELIVERED: 'Livrée',
    VALIDATED: 'Validée',
    CLOSED: 'Clôturée',
    DISPUTED: 'En litige',
  },
  fmtAmount: (amount: number) => String(amount),
  fmtDate: () => '30/12/2026',
}));

import TaskTrackingPage from '@/app/tracking/page';
import type { TrackingItem } from '@/lib/types';

const collaboratorTask = {
  id: 21,
  taskTitle: 'Créer une application web',
  offerTitle: 'Projet de développement',
  myRole: 'COLLABORATOR' as const,
  counterpartIds: [8],
  counterpartName: 'Jean Dupont',
  budget: 100000,
  deadline: '2026-12-30T00:00:00.000Z',
  status: 'ASSIGNED',
  progress: 0,
  disputeReason: null,
};

const delegatorTask = {
  ...collaboratorTask,
  id: 22,
  taskTitle: 'Développer une API',
  myRole: 'DELEGATOR' as const,
  status: 'DELIVERED',
  progress: 100,
};

const validatedTask = {
  ...collaboratorTask,
  id: 23,
  status: 'VALIDATED',
  progress: 100,
};

const trackingResponse: { data: TrackingItem[]; meta: { totalPages: number } } = {
  data: [collaboratorTask],
  meta: {
    totalPages: 1,
  },
};

const taskFiles = [
  {
    id: 5,
    name: 'brief.pdf',
  },
];

function renderPage() {
  return render(<TaskTrackingPage />);
}

async function openPage(response: typeof trackingResponse = trackingResponse) {
  mocks.api.mockImplementation((url: string) => {
    if (url.startsWith('/tracking/mine')) {
      if (url === '/tracking/mine?page=2') {
        return Promise.resolve({ data: [], meta: response.meta });
      }

      return Promise.resolve(response);
    }

    if (url.endsWith('/files')) {
      return Promise.resolve([]);
    }

    return Promise.resolve({});
  });

  await act(async () => {
    renderPage();
  });
}

beforeEach(() => {
  mocks.api.mockReset();
  mocks.json.mockReset();
  mocks.downloadFile.mockReset();

  mocks.api.mockImplementation((url: string) => {
    if (url.startsWith('/tracking/mine')) {
      return Promise.resolve(trackingResponse);
    }

    if (url.endsWith('/files')) {
      return Promise.resolve([]);
    }

    return Promise.resolve({});
  });

  mocks.json.mockImplementation((method: string, body: object) => ({
    method,
    body,
  }));

  mocks.downloadFile.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('US-22 — Task tracking', () => {
  it('Given a candidate opens tracking, When the page loads, Then it displays the tracked task', async () => {
    // Setup
    await openPage();

    // Action
    const heading = await screen.findByRole('heading', {
      name: 'Créer une application web',
    });

    // Assertion
    expect(heading).toBeTruthy();
  });

  it('Given a candidate opens tracking, When the page loads, Then it requests the first tracking page', async () => {
    // Setup
    await openPage();

    // Action
    await waitFor(() => {
      const firstPageWasRequested = mocks.api.mock.calls.some(
        ([url]) => url === '/tracking/mine?page=1',
      );
      if (!firstPageWasRequested) {
        throw new Error('La première page du suivi doit être demandée.');
      }
    });

    // Assertion
    expect(mocks.api).toHaveBeenCalledTimes(1);
  });

  it('Given tracking is loading, When the API request is pending, Then it displays the loading message', async () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));

    // Action
    renderPage();

    // Assertion
    expect(screen.getByText('Chargement...')).toBeTruthy();
  });

  it('Given the tracking API returns an error, When opening tracking, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Impossible de charger le suivi'));

    // Action
    renderPage();

    // Assertion
    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Impossible de charger le suivi');
  });

  it('Given a candidate has no tracked tasks, When loading finishes, Then it displays the empty message', async () => {
    // Setup
    await openPage({ data: [], meta: { totalPages: 1 } });

    // Action
    const emptyMessage = await screen.findByText(
      'Aucune tâche en cours de suivi.',
    );

    // Assertion
    expect(emptyMessage).toBeTruthy();
  });

  it('Given a collaborator has an assigned task, When clicking start, Then it sends the start action to the API', async () => {
    // Setup
    await openPage();

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Démarrer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/21/start',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given a collaborator has an ongoing task, When clicking deliver, Then it sends the delivery action to the API', async () => {
    // Setup
    await openPage({
      data: [{ ...collaboratorTask, status: 'IN_PROGRESS', progress: 50 }],
      meta: { totalPages: 1 },
    });

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Livrer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/21/deliver',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given a delegator has received a delivery, When validating it, Then it sends the validation action to the API', async () => {
    // Setup
    await openPage({
      data: [delegatorTask],
      meta: { totalPages: 1 },
    });

    // Action
    fireEvent.click(
      await screen.findByRole('button', { name: 'Valider le livrable' }),
    );

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/22/validate',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given a delegator has validated a task, When closing it, Then it sends the close action to the API', async () => {
    // Setup
    await openPage({
      data: [{
        ...delegatorTask,
        status: 'VALIDATED',
      }],
      meta: { totalPages: 1 },
    });

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Clôturer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/22/close',
        { method: 'POST', body: {} },
      );
    });
  });

  it('Given a task is in progress, When opening a dispute, Then it sends the trimmed reason to the API', async () => {
    // Setup
    vi.spyOn(window, 'prompt').mockReturnValue('  Livraison incomplète  ');
    await openPage({
      data: [{
        ...collaboratorTask,
        status: 'IN_PROGRESS',
      }],
      meta: { totalPages: 1 },
    });
    // Action
    fireEvent.click(
      await screen.findByRole('button', { name: 'Ouvrir un litige' }),
    );
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/21/dispute',
        {
          method: 'POST',
          body: { reason: 'Livraison incomplète' },
        },
      );
    });
  });

  it('Given a candidate opens task files, When clicking the files button, Then it requests the task files', async () => {
    // Setup
    await openPage();

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Fichiers' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/tasks/21/files');
    });
  });

  it('Given a task has files, When opening its files, Then it displays the file name', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url.startsWith('/tracking/mine')) {
        return Promise.resolve(trackingResponse);
      }
      if (url === '/tasks/21/files') {
        return Promise.resolve(taskFiles);
      }
      return Promise.resolve({});
    });
    await act(async () => {
      renderPage();
    });
    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Fichiers' }));
    // Assertion


    expect(await screen.findByText('brief.pdf')).toBeTruthy();
  });

  it('Given a candidate downloads a task file, When clicking download, Then it calls the download helper', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url.startsWith('/tracking/mine')) {
        return Promise.resolve(trackingResponse);
      }
      if (url === '/tasks/21/files') {
        return Promise.resolve(taskFiles);
      }
      return Promise.resolve({});
    });
    await act(async () => {
      renderPage();
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Fichiers' }));
    await screen.findByText('brief.pdf');
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Télécharger' }));
    // Assertion


    expect(mocks.downloadFile).toHaveBeenCalledWith(5, 'brief.pdf');
  });

  it('Given a candidate deletes a task file, When clicking delete, Then it calls the file deletion API', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url.startsWith('/tracking/mine')) {
        return Promise.resolve(trackingResponse);
      }
      if (url === '/tasks/21/files') {
        return Promise.resolve(taskFiles);
      }
      return Promise.resolve({});
    });
    await act(async () => {
      renderPage();
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Fichiers' }));
    await screen.findByText('brief.pdf');
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith(
        '/files/5',
        { method: 'DELETE' },
      );
    });
  });

  it('Given a validated task, When sending a review, Then it sends the default five-star rating', async () => {
    // Setup
    await openPage({
      data: [validatedTask],
      meta: { totalPages: 1 },
    });

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Envoyer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/23/reviews',
        {
          method: 'POST',
          body: { rating: 5 },
        },
      );
    });
  });

  it('Given a candidate writes a review, When selecting a rating and comment, Then it sends both values', async () => {
    // Setup
    await openPage({
      data: [validatedTask],
      meta: { totalPages: 1 },
    });
    fireEvent.click(await screen.findByRole('button', { name: '3 étoiles' }));
    fireEvent.change(screen.getByPlaceholderText('Commentaire (facultatif)'), {
      target: { value: 'Bonne collaboration.' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/23/reviews',
        {
          method: 'POST',
          body: {
            rating: 3,
            comment: 'Bonne collaboration.',
          },
        },
      );
    });
  });

  it('Given a candidate has multiple tracking pages, When clicking see more, Then it requests the next page', async () => {
    // Setup
    await openPage({
      data: [collaboratorTask],
      meta: { totalPages: 2 },
    });

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Voir plus ...' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/tracking/mine?page=2');
    });
  });

  it('Given a collaborator has an ongoing task, When changing progress, Then it sends the updated progress to the API', async () => {
    // Setup
    await openPage({
      data: [{
        ...collaboratorTask,
        status: 'IN_PROGRESS',
        progress: 40,
      }],
      meta: { totalPages: 1 },
    });
    const progressInput = await screen.findByRole('slider');
    // Action
    fireEvent.mouseUp(progressInput, {
      target: { value: '60' },
    });
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/21/progress',
        {
          method: 'PATCH',
          body: { progress: 60 },
        },
      );
    });
  });
});
