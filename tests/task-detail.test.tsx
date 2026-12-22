import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  downloadFile: vi.fn(),
  push: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
  downloadFile: mocks.downloadFile,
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

vi.mock('@/components/Avatar', () => ({
  Avatar: ({ first, last }: { first: string; last: string }) => (
    <span>{first} {last}</span>
  ),
}));

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
  Loading: () => <p>Chargement...</p>,
}));

vi.mock('@/components/SuccessModal', () => ({
  SuccessModal: ({
    open,
    title,
    description,
    actions,
  }: {
    open: boolean;
    title: string;
    description: string;
    actions: { label: string; onClick: () => void }[];
  }) =>
    open ? (
      <div role="dialog">
        <h2>{title}</h2>
        <p>{description}</p>
        {actions.map((action) => (
          <button key={action.label} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
      </div>
    ) : null,
}));

import TaskOfferDetailPage from '@/app/tasks/[id]/page';

const task = {
  id: 21,
  name: 'Créer une application web',
  description: 'Développer une application avec React.',
  skills: [{ skill: { id: 1, name: 'React' } }],
  requiredLevel: null,
  files: [{ id: 5, name: 'brief.pdf' }],
  minBudget: 50000,
  maxBudget: 100000,
  deadline: '2026-12-30T00:00:00.000Z',
  placesLeft: 3,
  hasQuiz: false,
};

const quizTask = {
  ...task,
  id: 22,
  name: 'Développer une API',
  hasQuiz: true,
};

const offer = {
  id: 12,
  name: 'Projet de développement',
  description: 'Une mission de développement web.',
  currency: 'FCFA',
  minBudget: 100000,
  maxBudget: 200000,
  delegator: {
    id: 8,
    firstName: 'Jean',
    lastName: 'Dupont',
  },
  tasks: [task, quizTask],
};

const reviews = {
  meta: { total: 1 },
  average: 4.5,
  data: [
    {
      id: 1,
      author: {
        firstName: 'Paul',
        lastName: 'Martin',
        profession: 'Développeur',
      },
      rating: 5,
      createdAt: '2026-11-15T00:00:00.000Z',
      comment: 'Très bonne collaboration.',
    },
  ],
};

const params = Promise.resolve({ id: '12' });

function renderPage() {
  return render(<TaskOfferDetailPage params={params} />);
}

beforeEach(() => {
  mocks.api.mockReset();
  mocks.json.mockReset();
  mocks.downloadFile.mockReset();
  mocks.push.mockReset();

  mocks.api.mockImplementation((url: string) => {
    if (url === '/marketplace/offers/12') return Promise.resolve(offer);
    if (url === '/users/8/reviews') return Promise.resolve(reviews);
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
});

describe('US-19 — Task offer detail and applications', () => {
  it('Given a visitor opens an offer, When the page loads, Then it displays the offer details', async () => {
    // Setup
    await act(async () => {
      renderPage();
      await params;
    });

    // Action
    const heading = await screen.findByRole('heading', {
      name: 'Projet de développement',
    });

    // Assertion
    expect(heading).toBeTruthy();
  });

  it('Given an offer is loaded, When viewing its tasks, Then it displays the task information', async () => {
    // Setup
    renderPage();

    // Action
    const taskHeading = await screen.findByRole('heading', {
      name: 'Créer une application web',
    });

    // Assertion
    expect(taskHeading).toBeTruthy();
  });

  it('Given an offer has reviews, When the reviews load, Then it displays the review information', async () => {
    // Setup
    renderPage();

    // Action
    const comment = await screen.findByText('Très bonne collaboration.');

    // Assertion
    expect(comment).toBeTruthy();
  });

  it('Given a visitor opens an offer, When the page loads, Then it requests the delegator reviews', async () => {
    // Setup
    renderPage();

    // Action
    await screen.findByText('Très bonne collaboration.');

    // Assertion
    expect(mocks.api).toHaveBeenCalledWith('/users/8/reviews');
  });

  it('Given a task has an attachment, When clicking download, Then it downloads the file', async () => {
    // Setup
    renderPage();
    await screen.findAllByText('brief.pdf');

    // Action
    fireEvent.click(screen.getAllByRole('button', {
      name: 'Télécharger brief.pdf',
    })[0]);

    // Assertion
    await waitFor(() => {
      expect(mocks.downloadFile).toHaveBeenCalledWith(5, 'brief.pdf');
    });
  });

  it('Given a task has available places and no quiz, When clicking apply, Then it opens the application form', async () => {
    // Setup
    renderPage();
    await screen.findByText('Créer une application web');

    // Action
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[0]);

    // Assertion
    expect(screen.getByPlaceholderText('Message de motivation (facultatif)')).toBeTruthy();
  });

  it('Given a task has no remaining places, When viewing the task, Then the apply button is disabled', async () => {
    // Setup
    const fullOffer = {
      ...offer,
      tasks: [{ ...task, placesLeft: 0 }],
    };
    mocks.api.mockImplementation((url: string) => {
      if (url === '/marketplace/offers/12') return Promise.resolve(fullOffer);
      return Promise.resolve(reviews);
    });
    renderPage();
    // Action
    const button = await screen.findByRole('button', { name: 'Complet' });
    // Assertion


    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it('Given a task requires a quiz, When clicking apply, Then it displays the quiz modal', async () => {
    // Setup
    renderPage();
    await screen.findByText('Développer une API');

    // Action
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[1]);

    // Assertion
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('Given a task requires a quiz, When choosing the quiz option, Then it redirects to the quiz page', async () => {
    // Setup
    renderPage();
    await screen.findByText('Développer une API');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[1]);
    await screen.findByRole('dialog');

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Okay' }));

    // Assertion
    expect(mocks.push).toHaveBeenCalledWith('/quiz/22');
  });

  it('Given a task requires a quiz, When choosing to apply without the quiz, Then it opens the application form', async () => {
    // Setup
    renderPage();
    await screen.findByText('Développer une API');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[1]);
    await screen.findByRole('dialog');

    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Postuler sans le quiz',
    }));

    // Assertion
    expect(screen.getByPlaceholderText('Message de motivation (facultatif)')).toBeTruthy();
  });

  it('Given a valid application, When submitting a motivation message, Then it sends the application to the API', async () => {
    // Setup
    renderPage();
    await screen.findByText('Créer une application web');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[0]);
    fireEvent.change(screen.getByPlaceholderText('Message de motivation (facultatif)'), {
      target: { value: 'Je suis motivé pour cette mission.' },
    });

    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Envoyer ma candidature',
    }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith(
        '/tasks/21/applications',
        expect.objectContaining({
          method: 'POST',
          body: { motivationMessage: 'Je suis motivé pour cette mission.' },
        }),
      );
    });
  });

  it('Given an application is sent successfully, When the request finishes, Then it displays the confirmation', async () => {
    // Setup
    renderPage();
    await screen.findByText('Créer une application web');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[0]);

    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Envoyer ma candidature',
    }));

    // Assertion
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('Given an application is sent successfully, When clicking view applications, Then it redirects to applications', async () => {
    // Setup
    renderPage();
    await screen.findByText('Créer une application web');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[0]);
    fireEvent.click(screen.getByRole('button', {
      name: 'Envoyer ma candidature',
    }));
    await screen.findByRole('dialog');

    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Voir mes candidatures',
    }));

    // Assertion
    expect(mocks.push).toHaveBeenCalledWith('/applications');
  });

  it('Given the application API returns an error, When submitting an application, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/marketplace/offers/12') return Promise.resolve(offer);
      if (url === '/users/8/reviews') return Promise.resolve(reviews);
      if (url === '/tasks/21/applications') {
        return Promise.reject(new Error('Candidature impossible'));
      }
      return Promise.resolve({});
    });
    renderPage();
    await screen.findByText('Créer une application web');
    fireEvent.click(screen.getAllByRole('button', { name: 'Postuler' })[0]);
    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Envoyer ma candidature',
    }));
    // Assertion


    expect(await screen.findByText('Candidature impossible')).toBeTruthy();
  });

  it('Given the offer API returns an error, When opening the page, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Offre indisponible'));

    // Action
    renderPage();

    // Assertion
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('Given an offer does not exist, When opening the page, Then it displays the not found message', async () => {
    // Setup
    mocks.api.mockResolvedValue(null);

    // Action
    renderPage();

    // Assertion
    expect(await screen.findByText('Offre introuvable')).toBeTruthy();
  });
});
