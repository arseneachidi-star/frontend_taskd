import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { PublicNavbar } from '../components/PublicNavbar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/tasks',
}));

afterEach(() => {
  cleanup();
});

describe('TECH-08 — Public navigation bar', () => {
  it('Given the public navbar, When rendering it, Then it displays the TaskD logo', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'TaskD Accueil' })).toBeTruthy();
  });

  it('Given the public navbar, When rendering it, Then it displays the task search link', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Chercher une tâche' }).getAttribute('href')).toBe('/tasks');
  });

  it('Given the public navbar, When rendering it, Then it displays the delegation link', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Déléguer une tâche' }).getAttribute('href')).toBe('/delegate');
  });

  it('Given the public navbar, When rendering it, Then it displays the why TaskD link', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Pourquoi TaskD' }).getAttribute('href')).toBe('/#pourquoi-taskd');
  });

  it('Given the public navbar, When rendering it, Then it displays the registration link', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: "S'inscrire" }).getAttribute('href')).toBe('/register');
  });

  it('Given the public navbar, When rendering it, Then it displays the login link', () => {
    // Setup
    // The public navbar is rendered.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Se Connecter' }).getAttribute('href')).toBe('/login');
  });

  it('Given the tasks page, When rendering the navbar, Then it highlights the active navigation link', () => {
    // Setup
    // The current pathname is /tasks.

    // Action
    render(<PublicNavbar />);

    // Assertion
    expect(screen.getByRole('link', { name: 'Chercher une tâche' }).className).toContain('font-semibold');
  });
});
