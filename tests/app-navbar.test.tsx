
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { AppNavbar } from '../components/AppNavbar';

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  logout: vi.fn(),
  api: vi.fn(),
  useCurrentUser: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/offers',
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
}));

vi.mock('@/lib/auth', () => ({
  logout: mocks.logout,
  useCurrentUser: mocks.useCurrentUser,
}));

beforeEach(() => {
  localStorage.clear();
  mocks.push.mockReset();
  mocks.logout.mockReset().mockResolvedValue(undefined);
  mocks.api.mockReset().mockResolvedValue({ count: 0 });
  mocks.useCurrentUser.mockReturnValue({ user: null });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('TECH-09 — Application navigation bar', () => {
  it('Given no connected user, When rendering the navbar, Then it displays the logo', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'TaskD Accueil' })).toBeTruthy();
  });

  it('Given a delegator mode, When rendering the navbar, Then it displays the delegator navigation', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });

    // Action
    render(<AppNavbar mode="delegator" />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Trouver un postulant' })).toBeTruthy();
  });

  it('Given a collaborator mode, When rendering the navbar, Then it displays the collaborator navigation', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });

    // Action
    render(<AppNavbar mode="collaborator" />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Mes candidatures' })).toBeTruthy();
  });

  it('Given a collaborator user, When rendering the navbar, Then it displays the profile link', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({
      user: { roles: ['COLLABORATOR'] },
    });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Mon profil' })).toBeTruthy();
  });

  it('Given a delegator user, When rendering the navbar, Then it does not display the profile link', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({
      user: { roles: ['DELEGATOR'] },
    });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.queryByRole('link', { name: 'Mon profil' })).toBeNull();
  });

  it('Given a user with both roles, When rendering the navbar, Then it displays the space switcher', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({
      user: { roles: ['DELEGATOR', 'COLLABORATOR'] },
    });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.getByRole('group', { name: "Changer d'espace" })).toBeTruthy();
  });

  it('Given a connected user, When rendering the navbar, Then it displays the messaging link', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({
      user: { roles: ['DELEGATOR'] },
    });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Messagerie' })).toBeTruthy();
  });

  it('Given a connected user, When rendering the navbar, Then it displays the notifications link', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({
      user: { roles: ['DELEGATOR'] },
    });

    // Action
    render(<AppNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Notifications' })).toBeTruthy();
  });

  it('Given the logout button, When clicking it, Then it displays the confirmation dialog', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });
    render(<AppNavbar />);

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }));

    // Assertion
    expect(screen.getByText('Êtes-vous sûr de vouloir quitter votre session ?')).toBeTruthy();
  });

  it('Given the logout confirmation dialog, When clicking cancel, Then it closes the dialog', () => {
    // Setup
    render(<AppNavbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }));

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    // Assertion
    expect(screen.queryByText('Êtes-vous sûr de vouloir quitter votre session ?')).toBeNull();
  });

  it('Given the logout confirmation dialog, When confirming logout, Then it redirects to login', async () => {
    // Setup
    render(<AppNavbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }));

    // Action
    fireEvent.click(screen.getAllByRole('button', { name: 'Se déconnecter' })[1]);

    // Assertion
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/login');
    });
  });

  it('Given a mode prop, When rendering the navbar, Then it stores the selected mode', async () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });

    // Action
    render(<AppNavbar mode="collaborator" />);

    // Assertion
    await waitFor(() => {
      expect(localStorage.getItem('taskd_mode')).toBe('collaborator');
    });
  });

  it('Given server-side rendering, When rendering the navbar, Then it uses the default delegator mode', () => {
    // Setup
    mocks.useCurrentUser.mockReturnValue({ user: null });

    // Action
    const html = renderToString(<AppNavbar />);

    // Assertion
    expect(html).toContain('Trouver un postulant');
  });

});
