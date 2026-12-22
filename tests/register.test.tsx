import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import RegisterPage from '../app/register/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  setToken: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...actual,
    api: mocks.api,
    setToken: mocks.setToken,
  };
});

beforeEach(() => {
  mocks.api.mockReset();
  mocks.setToken.mockReset();
  mocks.push.mockReset();
});

afterEach(() => {
  cleanup();
});

function fillRegistration(password = 'Password1', confirmation = password) {
  const fields = [
    ['Ex. HESSANON', 'Atchidi'],
    ['Ex. Jim', 'Arsene'],
    ['Ex. jim.hessanon', 'arsene229'],
    ['+229 61 00 00 00', '61 00 00 00'],
    ['nom@domaine.com', 'arsene@example.com'],
    ['Ex. Expert en cybersécurité', 'Développeur'],
  ];

  for (const [placeholder, value] of fields) {
    fireEvent.change(screen.getByPlaceholderText(placeholder), {
      target: { value },
    });
  }

  const passwordFields = screen.getAllByPlaceholderText('••••••••');

  fireEvent.change(passwordFields[0], {
    target: { value: password },
  });

  fireEvent.change(passwordFields[1], {
    target: { value: confirmation },
  });
}

function acceptTerms() {
  fireEvent.click(screen.getByLabelText(
    "J'accepte les conditions générales d'utilisation",
  ));
}

describe('US-03 — Registration page', () => {
  it('Given a visitor, When opening the registration page, Then it displays the registration form', () => {
    // Setup
    // No additional data is required.

    // Action
    render(<RegisterPage />);

    // Assertion
    expect(
      screen.getByRole('heading', { name: 'Inscrivez-vous ici' }) &&
      screen.getByRole('button', { name: 'Continuer' }),
    ).toBeTruthy();
  });

  it('Given incomplete information, When submitting the form, Then it displays a required fields error', async () => {
    // Setup
    render(<RegisterPage />);

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(
      await screen.findByText('Veuillez remplir tous les champs pour continuer.'),
    ).toBeTruthy();
  });

  it('Given a weak password, When submitting the form, Then it displays the password rules', async () => {
    // Setup
    render(<RegisterPage />);
    fillRegistration('password', 'password');
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(
      await screen.findByText(
        'Mot de passe : 8 caractères minimum avec une majuscule, une minuscule et un chiffre.',
      ),
    ).toBeTruthy();
  });

  it('Given different passwords, When submitting the form, Then it displays a mismatch error', async () => {
    // Setup
    render(<RegisterPage />);
    fillRegistration('Password1', 'Password2');
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(
      await screen.findByText('Les mots de passe ne correspondent pas.'),
    ).toBeTruthy();
  });

  it('Given no selected role, When submitting the form, Then it asks the visitor to choose a role', async () => {
    // Setup
    render(<RegisterPage />);
    fillRegistration();
    fireEvent.click(screen.getByLabelText('Réaliser des tâches'));
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(await screen.findByText('Choisissez au moins un rôle.')).toBeTruthy();
  });

  it('Given unaccepted terms, When submitting the form, Then it displays the terms error', async () => {
    // Setup
    render(<RegisterPage />);
    fillRegistration();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(await screen.findByText('Vous devez accepter les CGU.')).toBeTruthy();
  });

  it('Given valid collaborator information, When registering, Then it creates the account and opens profile completion', async () => {
    // Setup
    mocks.api
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ token: 'register-token' });
    render(<RegisterPage />);
    fillRegistration();
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    await waitFor(() => {
      expect({
        token: mocks.setToken.mock.calls[0]?.[0],
        destination: mocks.push.mock.calls[0]?.[0],
        calls: mocks.api.mock.calls.length,
      }).toEqual({
        token: 'register-token',
        destination: '/profile/complete',
        calls: 2,
      });
    });
  });

  it('Given valid delegator information, When registering, Then it opens the offers page', async () => {
    // Setup
    mocks.api
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ token: 'delegator-token' });
    render(<RegisterPage />);
    fillRegistration();
    fireEvent.click(screen.getByLabelText('Réaliser des tâches'));
    fireEvent.click(screen.getByLabelText('Déléguer des tâches'));
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/offers');
    });
  });

  it('Given a registration API failure, When submitting valid information, Then it displays a generic error', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Network failure'));
    render(<RegisterPage />);
    fillRegistration();
    acceptTerms();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(await screen.findByText('Une erreur est survenue.')).toBeTruthy();
  });
});
