import { act, fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import QuizAttemptPage from '@/app/quiz/[id]/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  push: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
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
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/StateMessage', () => ({
  Loading: () => <div>Chargement...</div>,
  ErrorBox: ({ message }: { message: string }) =>
    message ? <div role="alert">{message}</div> : null,
}));

const quiz = {
  id: 5,
  title: 'Quiz de développement web',
  alreadyAttempted: false,
  myScore: null,
  questions: [
    {
      id: 101,
      statement: 'Que signifie HTML ?',
      duration: 30,
      options: [
        { id: 1, title: 'HyperText Markup Language' },
        { id: 2, title: 'HighText Machine Language' },
      ],
    },
    {
      id: 102,
      statement: 'Quel langage permet de styliser une page web ?',
      duration: 20,
      options: [
        { id: 3, title: 'CSS' },
        { id: 4, title: 'SQL' },
      ],
    },
  ],
};

const params = Promise.resolve({ id: '12' });

async function renderPage() {
  await act(async () => {
    render(<QuizAttemptPage params={params} />);
    await params;
  });
}

afterEach(() => {
  cleanup();
});

describe('US-20 — Quiz attempt', () => {
  beforeEach(() => {
    mocks.api.mockReset();
    mocks.json.mockReset();
    mocks.push.mockReset();

    mocks.json.mockImplementation((method, body) => ({
      method,
      body,
    }));

    mocks.api.mockImplementation((url: string) => {
      if (url === '/tasks/12/quiz') {
        return Promise.resolve(quiz);
      }

      if (url === '/tasks/12/quiz/submit') {
        return Promise.resolve({
          score: 80,
          correct: 8,
          total: 10,
        });
      }

      return Promise.reject(new Error('Route API inconnue'));
    });
  });

  it('Given a visitor opens a quiz, When the page loads, Then it displays the first question', async () => {
    // Setup
    await renderPage();

    // Action
    const question = await screen.findByText('Que signifie HTML ?');

    // Assertion
    expect(question).toBeTruthy();
  });

  it('Given a visitor opens a quiz, When the quiz is requested, Then it calls the task quiz API', async () => {
    // Setup
    await renderPage();

    // Action
    await screen.findByText('Que signifie HTML ?');

    // Assertion
    expect(mocks.api).toHaveBeenCalledWith('/tasks/12/quiz');
  });

  it('Given a quiz is loading, When the API request is pending, Then it displays the loading message', async () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));

    // Action
    await renderPage();

    // Assertion
    expect(screen.getByText('Chargement...')).toBeTruthy();
  });

  it('Given the quiz API returns an error, When opening the quiz, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Impossible de charger le quiz'));

    // Action
    await renderPage();

    // Assertion
    expect(await screen.findByText('Impossible de charger le quiz')).toBeTruthy();
  });

  it('Given a question has multiple options, When selecting an answer, Then it marks the selected option', async () => {
    // Setup
    await renderPage();
    await screen.findByText('Que signifie HTML ?');
    // Action
    const option = screen.getByRole('button', {
      name: /HyperText Markup Language/,
    });
    fireEvent.click(option);
    // Assertion


    expect(option.querySelector('div')?.className).toContain('border-[#0091EA]');
  });

  it('Given a visitor answers a question, When clicking next, Then it displays the following question', async () => {
    // Setup
    await renderPage();
    await screen.findByText('Que signifie HTML ?');
    // Action
    fireEvent.click(
      screen.getByRole('button', {
        name: /HyperText Markup Language/,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    // Assertion


    expect(
      await screen.findByText('Quel langage permet de styliser une page web ?')
    ).toBeTruthy();
  });

  it('Given a visitor answers all questions, When finishing the quiz, Then it submits the selected answers', async () => {
    // Setup
    await renderPage();
    await screen.findByText('Que signifie HTML ?');
    // Action
    fireEvent.click(
      screen.getByRole('button', {
        name: /HyperText Markup Language/,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    await screen.findByText('Quel langage permet de styliser une page web ?');
    fireEvent.click(screen.getByRole('button', { name: /CSS/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.json).toHaveBeenCalledWith('POST', {
        answers: [
          { questionId: 101, optionId: 1 },
          { questionId: 102, optionId: 3 },
        ],
      });
    });
  });

  it('Given the quiz is completed, When the API returns the result, Then it redirects to the result page', async () => {
    // Setup
    await renderPage();
    await screen.findByText('Que signifie HTML ?');
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    await screen.findByText('Quel langage permet de styliser une page web ?');
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.push).toHaveBeenCalledWith(
        '/quiz/12/result?score=80&correct=8&total=10'
      );
    });
  });

  it('Given a visitor has already attempted the quiz, When opening it, Then it displays the previous score', async () => {
    // Setup
    mocks.api.mockResolvedValue({
      ...quiz,
      alreadyAttempted: true,
      myScore: 75,
    });

    // Action
    await renderPage();

    // Assertion
    expect(
      await screen.findByText('Vous avez déjà passé ce quiz')
    ).toBeTruthy();
  });

  it('Given a visitor has already attempted the quiz, When viewing the result, Then it provides a link back to the offers', async () => {
    // Setup
    mocks.api.mockResolvedValue({
      ...quiz,
      alreadyAttempted: true,
      myScore: 75,
    });
    // Action
    await renderPage();
    const link = await screen.findByRole('link', {
      name: 'Retour aux offres',
    });
    // Assertion


    expect(link.getAttribute('href')).toBe('/tasks');
  });

  it('Given the quiz submission API returns an error, When finishing the quiz, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/tasks/12/quiz') {
        return Promise.resolve(quiz);
      }
      if (url === '/tasks/12/quiz/submit') {
        return Promise.reject(new Error('Impossible d’envoyer les réponses'));
      }
      return Promise.reject(new Error('Route API inconnue'));
    });
    await renderPage();
    await screen.findByText('Que signifie HTML ?');
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    await screen.findByText('Quel langage permet de styliser une page web ?');
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion


    expect(
      await screen.findByText('Impossible d’envoyer les réponses')
    ).toBeTruthy();
  });
});
