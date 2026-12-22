import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import LoginPage from '../app/login/page';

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

function fillLogin(identifier = 'arsene@example.com', password = 'Password1') {
  fireEvent.change(screen.getByPlaceholderText('Ex. jim.hessanon@gmail.com'), {
    target: { value: identifier },
  });
  fireEvent.change(screen.getByPlaceholderText('••••••••'), {
    target: { value: password },
  });
}

describe('US-02 — Login page', () => {
  it('Given a visitor, When opening the login page, Then it displays the login form', () => {
    // Setup
    // No additional data is required.

    // Action
    render(<LoginPage />);

    // Assertion
    expect(
      screen.getByRole('heading', { name: 'Connectez vous' }) &&
      screen.getByRole('button', { name: 'Se connecter' }),
    ).toBeTruthy();
  });

  it('Given empty credentials, When submitting the form, Then it displays a validation error', async () => {
    // Setup
    render(<LoginPage />);

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    // Assertion
    expect(
      await screen.findByText('Veuillez renseigner votre identifiant et votre mot de passe.'),
    ).toBeTruthy();
  });

  it('Given valid collaborator credentials, When submitting the form, Then it stores the token and opens tasks', async () => {
    // Setup
    mocks.api.mockResolvedValue({
      token: 'token-123',
      expiresAt: '2027-01-01',
      user: { id: 1, firstName: 'Arsene', lastName: 'Atchidi', roles: ['COLLABORATOR'] },
    });
    render(<LoginPage />);
    fillLogin();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    // Assertion
    await waitFor(() => {
      expect({
        token: mocks.setToken.mock.calls[0]?.[0],
        destination: mocks.push.mock.calls[0]?.[0],
      }).toEqual({ token: 'token-123', destination: '/tasks' });
    });
  });

  it('Given valid delegator credentials, When submitting the form, Then it opens the offers page', async () => {
    // Setup
    mocks.api.mockResolvedValue({
      token: 'token-456',
      expiresAt: '2027-01-01',
      user: { id: 2, firstName: 'Jean', lastName: 'Dupont', roles: ['DELEGATOR'] },
    });
    render(<LoginPage />);
    fillLogin();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/offers');
    });
  });

  it('Given an API failure, When submitting valid credentials, Then it displays a generic error', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Network failure'));
    render(<LoginPage />);
    fillLogin();

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    // Assertion
    expect(await screen.findByText('Une erreur est survenue.')).toBeTruthy();
  });
});
