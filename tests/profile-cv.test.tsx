import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  push: vi.fn(),
  user: { id: 7 },
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('@/lib/auth', () => ({
  useCurrentUser: () => ({ user: mocks.user }),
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
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
}));

vi.mock('@/components/SuccessModal', () => ({
  SuccessModal: ({
    open,
    title,
    actions,
  }: {
    open: boolean;
    title: string;
    actions: { label: string; onClick: () => void }[];
  }) =>
    open ? (
      <div role="dialog">
        <h2>{title}</h2>
        {actions.map((action) => (
          <button key={action.label} onClick={action.onClick}>
            {action.label}
          </button>
        ))}
      </div>
    ) : null,
}));

import CreateCvPage from '@/app/profile/cv/page';

const availableSkills = [
  { id: 1, name: 'React' },
  { id: 2, name: 'PHP' },
];

const emptyProfile = {
  jobProfiles: [],
  cv: null,
};

const existingProfile = {
  jobProfiles: [],
  cv: {
    function: 'Développeur web',
    biography: 'Développeur passionné.',
    experiences: [
      {
        id: 1,
        name: 'Stage informatique',
        startDate: '2023-01-01T00:00:00.000Z',
        endDate: null,
        activity: 'Développement web',
      },
    ],
    skills: [
      {
        functionSkill: 'Développement frontend',
        skill: { id: 1, name: 'React' },
      },
    ],
  },
};

beforeEach(() => {
  mocks.api.mockReset();
  mocks.json.mockReset();
  mocks.push.mockReset();
  mocks.user = { id: 7 };

  mocks.api.mockImplementation((url: string) => {
    if (url === '/skills') return Promise.resolve(availableSkills);
    return Promise.resolve(emptyProfile);
  });

  mocks.json.mockReturnValue({
    method: 'PUT',
    body: {},
  });
});

afterEach(() => {
  cleanup();
});

describe('US-17 — Create and edit CV', () => {
  it('Given an authenticated user, When opening the page, Then it loads the available skills', async () => {
    // Setup
    render(<CreateCvPage />);

    // Action
    await screen.findByRole('heading', { name: 'Créer votre CV' });

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/skills');
    });
  });

  it('Given an existing CV, When opening the page, Then it displays the saved information', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });

    // Action
    render(<CreateCvPage />);

    // Assertion
    expect(await screen.findByDisplayValue('Développeur web')).toBeTruthy();
  });

  it('Given an empty CV, When adding an experience, Then it displays the experience fields', async () => {
    // Setup
    render(<CreateCvPage />);

    // Action
    fireEvent.click(await screen.findByRole('button', {
      name: 'Ajouter une Expérience',
    }));

    // Assertion
    expect(screen.getByText("Nom de l'expérience")).toBeTruthy();
  });

  it('Given an existing experience, When removing it, Then it disappears from the page', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });

    // Action
    render(<CreateCvPage />);
    await screen.findByDisplayValue('Stage informatique');
    fireEvent.click(screen.getAllByRole('button', { name: 'Supprimer' })[0]);

    // Assertion
    expect(screen.queryByDisplayValue('Stage informatique')).toBeNull();
  });

  it('Given an empty CV, When adding a skill, Then it displays the skill selector', async () => {
    // Setup
    render(<CreateCvPage />);

    // Action
    fireEvent.click(await screen.findByRole('button', {
      name: 'Ajouter une compétence',
    }));

    // Assertion
    expect(screen.getByRole('option', { name: 'React' })).toBeTruthy();
  });

  it('Given an empty function, When saving the CV, Then it displays a validation error', async () => {
    // Setup
    render(<CreateCvPage />);

    // Action
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer' }));

    // Assertion
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('Given a skill without a function, When saving the CV, Then it displays a skill validation error', async () => {
    // Setup
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });
    fireEvent.click(screen.getByRole('button', {
      name: 'Ajouter une compétence',
    }));

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    // Assertion
    expect(await screen.findByText('Chaque compétence doit avoir un nom et une fonction.')).toBeTruthy();
  });

  it('Given a valid CV, When saving it, Then it sends the CV data to the API', async () => {
    // Setup
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.api).toHaveBeenCalledWith('/profile/cv', expect.any(Object));
    });
  });

  it('Given a successful save, When the CV is saved, Then it displays the success modal', async () => {
    // Setup
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    // Assertion
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('Given a successful save, When clicking discover offers, Then it redirects to tasks', async () => {
    // Setup
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await screen.findByRole('dialog');

    // Action
    fireEvent.click(screen.getByRole('button', {
      name: 'Découvrir les offres',
    }));

    // Assertion
    expect(mocks.push).toHaveBeenCalledWith('/tasks');
  });

  it('Given a failed save request, When saving the CV, Then it displays the API error', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      if (url === '/profile/cv') return Promise.reject(new Error('Erreur serveur'));
      return Promise.resolve(emptyProfile);
    });
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    // Assertion


    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('Given an existing experience, When editing its information, Then it updates the experience fields', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByDisplayValue('Stage informatique'), {
      target: { value: 'Stage développeur' },
    });
    fireEvent.change(screen.getByDisplayValue('Développement web'), {
      target: { value: 'Développement Laravel' },
    });
    // Action
    fireEvent.change(screen.getAllByRole('combobox')[0], {
      target: { value: '5' },
    });
    // Assertion


    expect([
      screen.getByDisplayValue('Stage développeur'),
      screen.getByDisplayValue('Développement Laravel'),
    ]).toHaveLength(2);
  });

  it('Given an experience in progress, When unchecking the current checkbox, Then it enables the end date fields', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });
    render(<CreateCvPage />);
    await screen.findByDisplayValue('Stage informatique');
    // Action
    fireEvent.click(screen.getByLabelText('En cours'));
    // Assertion
    const endDateSelect = screen.getAllByRole('combobox')[2] as HTMLSelectElement;


    expect(endDateSelect.disabled).toBe(false);
  });

  it('Given an existing skill, When changing its name and function, Then it updates the skill fields', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });
    render(<CreateCvPage />);
    await screen.findByDisplayValue('Développement frontend');
    // Action
    fireEvent.change(screen.getAllByRole('combobox')[4], {
      target: { value: '2' },
    });
    fireEvent.change(screen.getByDisplayValue('Développement frontend'), {
      target: { value: 'Développement backend' },
    });
    // Assertion


    expect(screen.getByDisplayValue('Développement backend')).toBeTruthy();
  });

  it('Given an existing CV, When editing the biography and saving, Then it sends formatted dates and updated information', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.resolve(existingProfile);
    });
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByDisplayValue('Développeur passionné.'), {
      target: { value: 'Nouvelle biographie' },
    });
    fireEvent.click(screen.getByLabelText('En cours'));
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.json).toHaveBeenCalledWith(
        'PUT',
        expect.objectContaining({
          function: 'Développeur web',
          biography: 'Nouvelle biographie',
          experiences: expect.arrayContaining([
            expect.objectContaining({
              startDate: '2023-01',
              endDate: `${new Date().getFullYear()}-12`,
            }),
          ]),
        }),
      );
    });
  });

  it('Given a profile loading error, When opening the CV page, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      return Promise.reject(new Error('Impossible de charger le profil'));
    });

    // Action
    render(<CreateCvPage />);

    // Assertion
    expect(await screen.findByText('Impossible de charger le profil')).toBeTruthy();
  });

  it('Given a non-standard save error, When saving the CV, Then it displays the fallback error message', async () => {
    // Setup
    mocks.api.mockImplementation((url: string) => {
      if (url === '/skills') return Promise.resolve(availableSkills);
      if (url === '/profile/cv') return Promise.reject('Erreur inconnue');
      return Promise.resolve(emptyProfile);
    });
    render(<CreateCvPage />);
    fireEvent.change(await screen.findByPlaceholderText('Entrer votre fonction'), {
      target: { value: 'Développeur web' },
    });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    // Assertion


    expect(await screen.findByText('Erreur')).toBeTruthy();
  });

});
