import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn((method: string, body?: unknown) => ({ method, body })),
  push: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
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
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
}));

import TaskWizardPage from '@/app/offers/[id]/tasks/new/page';

const skills = [
  { id: 1, name: 'PHP' },
  { id: 2, name: 'Laravel' },
];

// Attend que la promesse params soit résolue et que la page soit affichée.
const taskParams = Promise.resolve({ id: '12' });

async function renderWizard() {
  let result;

  await act(async () => {
    result = render(
      <Suspense fallback={<p>Chargement...</p>}>
        <TaskWizardPage params={taskParams} />
      </Suspense>,
    );
    await taskParams;
  });

  await screen.findByRole('heading', {
    name: /Déchargez vous de vos tâches/,
  });

  return result;
}

// Récupère un champ à partir du texte de son label.
function fieldByLabel(label: string) {
  const labelElement = screen.getByText(label, { selector: 'label' });

  return labelElement.parentElement!.querySelector('input, textarea, select') as
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
}

// Remplit les informations obligatoires et atteint l'étape des compétences.
async function reachStepThree() {
  fireEvent.change(fieldByLabel('Donnez un nom à la tâche'), {
    target: { value: 'Développer une API' },
  });

  fireEvent.change(fieldByLabel('Décrivez un peu plus la tâche à faire'), {
    target: { value: 'Créer une API avec Laravel.' },
  });

  fireEvent.change(fieldByLabel('Deadline'), {
    target: { value: '2099-01-01' },
  });

  fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));

  fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));

  await screen.findByText('Compétences recherchées');
}

// Atteint la dernière étape avec une compétence et un budget valides.
async function reachStepFour() {
  await reachStepThree();

  fireEvent.click(await screen.findByRole('button', { name: 'PHP' }));

  fireEvent.change(screen.getByPlaceholderText('Min'), {
    target: { value: '30000' },
  });

  fireEvent.change(screen.getByPlaceholderText('Max'), {
    target: { value: '80000' },
  });

  fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));

  await screen.findByRole('button', { name: 'Terminer' });
}

afterEach(() => cleanup());

describe('US-14 — Create a task with the wizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);

      return Promise.resolve({ id: 42 });
    });
  });

  it('Given a new task, When opening the wizard, Then it displays the first step', async () => {
    // Setup

    // Action
    await renderWizard();

    // Assertion
    expect(screen.getByRole('heading', {
      name: /Déchargez vous de vos tâches/,
    })).toBeTruthy();
  });

  it('Given incomplete task information, When continuing to the next step, Then it displays a validation error', async () => {
    // Setup
    await renderWizard();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));

    // Assertion
    expect(screen.getByRole('alert').textContent).toContain(
      'Nom, description et deadline',
    );
  });

  it('Given valid task information, When continuing, Then it displays the attachment step', async () => {
    // Setup
    await renderWizard();
    fireEvent.change(fieldByLabel('Donnez un nom à la tâche'), {
      target: { value: 'Développer une API' },
    });
    fireEvent.change(fieldByLabel('Décrivez un peu plus la tâche à faire'), {
      target: { value: 'Créer une API avec Laravel.' },
    });
    fireEvent.change(fieldByLabel('Deadline'), {
      target: { value: '2099-01-01' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    // Assertion


    expect(screen.getByText('Ajoutez des images et/ou documents')).toBeTruthy();
  });

  it('Given an attachment step, When continuing without adding a file, Then it displays the skills step', async () => {
    // Setup
    await renderWizard();
    await reachStepThree();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    // Assertion


    expect(screen.getByText('Compétences recherchées')).toBeTruthy();
  });

  it('Given no selected skill, When continuing from the skills step, Then it displays a validation error', async () => {
    // Setup
    await renderWizard();
    await reachStepThree();
    fireEvent.change(screen.getByPlaceholderText('Min'), {
      target: { value: '30000' },
    });
    fireEvent.change(screen.getByPlaceholderText('Max'), {
      target: { value: '80000' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    // Assertion


    expect(screen.getByRole('alert').textContent).toContain(
      'Choisissez au moins une compétence',
    );
  });

  it('Given valid task information and a selected skill, When continuing, Then it displays the quiz step', async () => {
    // Setup
    await renderWizard();
    await reachStepThree();
    fireEvent.click(await screen.findByRole('button', { name: 'PHP' }));
    fireEvent.change(screen.getByPlaceholderText('Min'), {
      target: { value: '30000' },
    });
    fireEvent.change(screen.getByPlaceholderText('Max'), {
      target: { value: '80000' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    // Assertion


    expect(screen.getByRole('button', { name: 'Terminer' })).toBeTruthy();
  });

  it('Given a quiz question without answers, When finishing the task, Then it displays a quiz validation error', async () => {
    // Setup
    await renderWizard();
    await reachStepFour();
    fireEvent.click(
      screen.getByRole('button', { name: 'Ajouter une Question' }),
    );
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion


    expect(screen.getByRole('alert').textContent).toContain(
      'Chaque question doit avoir un énoncé',
    );
  });

  it('Given valid task information without a quiz, When finishing, Then it creates and publishes the task', async () => {
    // Setup
    await renderWizard();
    await reachStepFour();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion


    await waitFor(() => expect(mocks.api).toHaveBeenCalledWith(
      '/tasks/42/publish',
      { method: 'POST', body: undefined },
    ));
  });

  it('Given a task creation API error, When finishing, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(skills);
      if (url === '/offers/12/tasks') {
        return Promise.reject(new Error('Impossible de créer la tâche'));
      }
      return Promise.resolve({ id: 42 });
    });
    await renderWizard();
    await reachStepFour();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion


    expect((await screen.findByRole('alert')).textContent).toContain(
      'Impossible de créer la tâche',
    );
  });

  it('Given a successfully published task, When publication completes, Then it displays the success modal', async () => {
    // Setup
    await renderWizard();
    await reachStepFour();
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
    // Assertion


    expect(
      await screen.findByRole('heading', { name: 'Félicitation' }),
    ).toBeTruthy();
  });
});
